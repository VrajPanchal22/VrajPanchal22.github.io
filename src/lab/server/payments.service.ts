import type { Emit, Payment } from "../protocol.ts";
import type { Database, Queryable } from "./db.ts";
import { HttpError } from "./http.ts";
import { customers, events, jobs, payments } from "./payments.repository.ts";
import type { PaymentInput } from "./validation.ts";

export const DAILY_LIMIT_CENTS = 1_000_000;

/** The business rules. This layer knows nothing about HTTP requests or how SQL is written. */
export class PaymentsService {
  private db: Database;
  private emit: Emit;
  constructor(db: Database, emit: Emit) {
    this.db = db;
    this.emit = emit;
  }

  private rule(trace: string, title: string, ok: boolean, detail?: string) {
    this.emit({ trace, layer: "rules", title, ok, detail });
  }

  list(trace: string, status: string | null) { return payments.list(this.db.read(trace), status); }
  customers(trace: string) { return customers.list(this.db.read(trace)); }

  async get(trace: string, id: number) {
    const db = this.db.read(trace);
    const payment = await payments.find(db, id);
    if (!payment) throw notFound(id);
    return { ...payment, events: await events.list(db, id) };
  }

  /** Saves the payment and the job that will charge it. The slow part happens later, in the worker. */
  create(trace: string, input: PaymentInput, key: string): Promise<{ payment: Payment; repeated: boolean }> {
    return this.db.transaction(trace, async (db) => {
      if (!await customers.lock(db, input.customerId)) {
        this.rule(trace, "Customer exists", false);
        throw new HttpError(422, "unknown_customer", "This customer doesn't exist.", { fields: { customerId: "Choose a customer." } });
      }

      const earlier = await payments.findByKey(db, key);
      if (earlier) {
        const same = earlier.customerId === input.customerId && earlier.amountCents === input.amountCents && earlier.reference === input.reference;
        this.rule(trace, "Seen this request before", same, same ? `Returned payment ${earlier.id} instead of creating another` : "Same key, different payment");
        if (!same) throw new HttpError(409, "key_reused", "This idempotency key was already used for a different payment.");
        return { payment: earlier, repeated: true };
      }

      const total = await payments.totalToday(db, input.customerId) + input.amountCents;
      const allowed = total <= DAILY_LIMIT_CENTS;
      this.rule(trace, "Within the customer's daily limit", allowed, `${dollars(total)} of ${dollars(DAILY_LIMIT_CENTS)}`);
      if (!allowed) throw new HttpError(422, "daily_limit", `This would take the customer over ${dollars(DAILY_LIMIT_CENTS)} today.`, { fields: { amountCents: "Over the customer's daily limit." } });

      const id = await payments.insert(db, input, key);
      await events.add(db, id, "created");
      await jobs.add(db, id, "charge", trace);
      return { payment: (await payments.find(db, id))!, repeated: false };
    });
  }

  rename(trace: string, id: number, reference: string, version: number) {
    return this.db.transaction(trace, async (db) => {
      const changed = await payments.rename(db, id, reference, version);
      const payment = await payments.find(db, id);
      if (!payment) throw notFound(id);
      this.rule(trace, "Nobody else changed it first", changed, `Sent version ${version}, the database has ${payment.version}`);
      if (!changed) throw new HttpError(412, "stale_version", "Someone changed this payment after you opened it. Load it again first.");
      await events.add(db, id, "renamed", reference);
      return payment;
    });
  }

  refund(trace: string, id: number) {
    return this.change(trace, id, "Only a paid payment can be refunded", "paid", async (db) => {
      await payments.setStatus(db, id, "refunding");
      await events.add(db, id, "refund requested");
      await jobs.add(db, id, "refund", trace);
    });
  }

  retry(trace: string, id: number) {
    return this.change(trace, id, "Only a failed payment can be tried again", "failed", async (db) => {
      await payments.setStatus(db, id, "queued");
      await events.add(db, id, "retry requested");
      await jobs.add(db, id, "charge", trace);
    });
  }

  remove(trace: string, id: number) {
    return this.change(trace, id, "Only a payment that never went through can be deleted", "failed", (db) => payments.remove(db, id));
  }

  /** Locks the payment, checks it is in the right state, then makes the change. */
  private change(trace: string, id: number, rule: string, needed: Payment["status"], work: (db: Queryable) => Promise<unknown>) {
    return this.db.transaction(trace, async (db) => {
      const payment = await payments.lock(db, id);
      if (!payment) throw notFound(id);
      const allowed = payment.status === needed;
      this.rule(trace, rule, allowed, `It is ${payment.status}`);
      if (!allowed) throw new HttpError(409, "wrong_state", `${rule}. This one is ${payment.status}.`);
      await work(db);
      return payments.find(db, id);
    });
  }
}

const notFound = (id: number) => new HttpError(404, "not_found", `There is no payment ${id}.`);
const dollars = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: cents % 100 ? 2 : 0 });
