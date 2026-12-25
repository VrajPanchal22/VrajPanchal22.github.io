import type { Payment, PaymentEvent, PaymentStatus } from "../protocol.ts";
import type { Queryable } from "./db.ts";
import type { PaymentInput } from "./validation.ts";

/** All SQL for payments lives here. Values always travel separately from the statement. */
const fields = `p.id, p.customer_id as "customerId", c.name as customer, p.amount_cents as "amountCents",
         p.reference, p.status, p.version, p.created_at as "createdAt"`;

export type JobKind = "charge" | "refund";

export const payments = {
  list: (db: Queryable, status: string | null) => db.query<Payment>(`
    select ${fields}
    from payments p join customers c on c.id = p.customer_id
    where $1::text is null or p.status = $1
    order by p.id desc
    limit 50`, [status]),

  find: async (db: Queryable, id: number) => (await db.query<Payment>(`
    select ${fields}
    from payments p join customers c on c.id = p.customer_id
    where p.id = $1`, [id]))[0] as Payment | undefined,

  /** Locks the row, so two changes to one payment take turns. */
  lock: async (db: Queryable, id: number) => (await db.query<Payment>(`
    select ${fields}
    from payments p join customers c on c.id = p.customer_id
    where p.id = $1
    for update of p`, [id]))[0] as Payment | undefined,

  findByKey: async (db: Queryable, key: string) => (await db.query<Payment>(`
    select ${fields}
    from payments p join customers c on c.id = p.customer_id
    where p.idempotency_key = $1`, [key]))[0] as Payment | undefined,

  totalToday: async (db: Queryable, customerId: number) => (await db.query<{ total: number }>(`
    select coalesce(sum(amount_cents), 0)::int as total
    from payments
    where customer_id = $1
      and created_at >= date_trunc('day', now())
      and status in ('queued', 'paid', 'refunding')`, [customerId]))[0].total,

  insert: async (db: Queryable, input: PaymentInput, key: string) => (await db.query<{ id: number }>(`
    insert into payments (customer_id, amount_cents, reference, idempotency_key)
    values ($1, $2, $3, $4)
    returning id`, [input.customerId, input.amountCents, input.reference, key]))[0].id,

  setStatus: (db: Queryable, id: number, status: PaymentStatus, providerRef: string | null = null) => db.query(`
    update payments
    set status = $2, provider_ref = coalesce($3, provider_ref), version = version + 1
    where id = $1`, [id, status, providerRef]),

  /** Only succeeds if nobody changed the payment since the caller read it. */
  rename: async (db: Queryable, id: number, reference: string, version: number) => (await db.query<{ id: number }>(`
    update payments
    set reference = $2, version = version + 1
    where id = $1 and version = $3
    returning id`, [id, reference, version])).length === 1,

  remove: (db: Queryable, id: number) => db.query("delete from payments where id = $1", [id]),
};

export const customers = {
  list: (db: Queryable) => db.query("select id, name, email from customers order by name"),

  /** The lock makes payments for one customer take turns, so the daily limit can't be passed by two at once. */
  lock: async (db: Queryable, id: number) => (await db.query<{ id: number }>(
    "select id from customers where id = $1 for update", [id])).length === 1,
};

export const events = {
  add: (db: Queryable, paymentId: number, type: string, detail: string | null = null) => db.query(
    "insert into payment_events (payment_id, type, detail) values ($1, $2, $3)", [paymentId, type, detail]),

  list: (db: Queryable, paymentId: number) => db.query<PaymentEvent>(`
    select id, type, detail, created_at as "createdAt"
    from payment_events
    where payment_id = $1
    order by id`, [paymentId]),
};

export const jobs = {
  add: (db: Queryable, paymentId: number, kind: JobKind, trace: string) => db.query(
    "insert into jobs (payment_id, kind, trace_id) values ($1, $2, $3)", [paymentId, kind, trace]),
};
