import type { Emit } from "../protocol.ts";
import type { Database } from "./db.ts";
import { events, payments, type JobKind } from "./payments.repository.ts";
import type { PaymentProvider } from "./provider.ts";

interface Job { id: number; paymentId: number; kind: JobKind; attempts: number; trace: string; waitedMs: number }

export const MAX_ATTEMPTS = 4;

/**
 * Takes jobs from the database and calls the payment provider.
 * PostgreSQL's NOTIFY wakes it up, but the jobs table is the truth: if a
 * notification is missed, the job is still there and the timer picks it up.
 */
export class PaymentWorker {
  private db: Database;
  private provider: PaymentProvider;
  private emit: Emit;
  private changed: () => void;
  private backoffMs: number;
  private timer?: ReturnType<typeof setTimeout>;
  private running = false;
  private wokenWhileRunning = false;
  private stopped = false;
  private work?: Promise<void>;

  constructor(db: Database, provider: PaymentProvider, emit: Emit, changed: () => void, backoffMs: number) {
    this.db = db;
    this.provider = provider;
    this.emit = emit;
    this.changed = changed;
    this.backoffMs = backoffMs;
  }

  /** Takes no new jobs, and waits for the one in progress to finish. */
  async stop() {
    this.stopped = true;
    clearTimeout(this.timer);
    await this.work;
  }

  wake() {
    if (this.stopped) return;
    if (this.running) this.wokenWhileRunning = true;
    else this.work = this.runWaitingJobs();
  }

  private async runWaitingJobs() {
    this.running = true;
    clearTimeout(this.timer);
    try {
      do {
        this.wokenWhileRunning = false;
        while (!this.stopped) {
          const job = await this.claim();
          if (!job) break;
          await this.run(job);
        }
      } while (this.wokenWhileRunning && !this.stopped);
      if (!this.stopped) await this.sleepUntilNextJob();
    } catch (error) {
      // Only happens if the tables themselves are broken, for example by a DROP in the SQL console.
      console.warn("The lab's worker stopped:", error);
    } finally {
      this.running = false;
      if (this.wokenWhileRunning) this.wake(); // a job arrived during the last few lines
    }
  }

  /** SKIP LOCKED lets many workers share one table without taking the same job. */
  private async claim(): Promise<Job | undefined> {
    const [job] = await this.quiet.query<Job>(`
      update jobs
      set state = 'running', attempts = attempts + 1, locked_at = now()
      where id = (
        select id from jobs
        where (state = 'ready' and run_at <= now())
           or (state = 'running' and locked_at < now() - interval '30 seconds') -- its worker died
        order by run_at, id
        for update skip locked
        limit 1
      )
      returning id, payment_id as "paymentId", kind, attempts, trace_id as trace,
                extract(epoch from now() - run_at)::float8 * 1000 as "waitedMs"`);
    if (job) this.emit({ trace: job.trace, layer: "queue", title: `Job ${job.id} picked up`, detail: `Attempt ${job.attempts} of ${MAX_ATTEMPTS}`, ms: Math.max(0, job.waitedMs), ok: true });
    return job;
  }

  private async run(job: Job) {
    const read = this.db.read(job.trace);
    const payment = await payments.find(read, job.paymentId);
    if (!payment) return; // deleted in the meantime
    // One key per payment, the same on every attempt, so the provider can spot a repeat.
    const key = `payment-${payment.id}`;
    const started = performance.now();
    try {
      // No transaction is open here. Waiting on another company must not hold database locks.
      const result = job.kind === "charge" ? await this.provider.charge(key, payment.amountCents) : await this.provider.refund(key);
      this.emit({ trace: job.trace, layer: "provider", title: job.kind === "charge" ? "Charge accepted" : "Refund accepted", detail: job.kind === "charge" && result.known ? "It already had this charge, so nothing was charged twice" : undefined, ms: performance.now() - started, ok: true });
      await this.finish(job, result.reference);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.emit({ trace: job.trace, layer: "provider", title: "No success from the provider", detail: message, ms: performance.now() - started, ok: false });
      await this.fail(job, message);
    }
    this.changed();
  }

  private finish(job: Job, reference: string | null) {
    const status = job.kind === "charge" ? "paid" : "refunded";
    this.emit({ trace: job.trace, layer: "worker", title: `Marked ${status}`, detail: job.attempts > 1 ? `Recovered on attempt ${job.attempts}` : undefined, ok: true });
    return this.db.transaction(job.trace, async (db) => {
      await db.query("update jobs set state = 'done', last_error = null where id = $1", [job.id]);
      await payments.setStatus(db, job.paymentId, status, reference);
      await events.add(db, job.paymentId, status, reference);
    });
  }

  private fail(job: Job, message: string) {
    if (job.attempts < MAX_ATTEMPTS) {
      const wait = this.backoffMs * 2 ** (job.attempts - 1);
      this.emit({ trace: job.trace, layer: "worker", title: `Trying again in ${wait / 1000} s`, detail: "Each wait is twice as long as the last", ok: true });
      return this.db.transaction(job.trace, async (db) => {
        await db.query("update jobs set state = 'ready', last_error = $2, run_at = now() + $3 * interval '1 millisecond' where id = $1", [job.id, message, wait]);
        await events.add(db, job.paymentId, "attempt failed", message);
      });
    }
    // Out of attempts. Stop, keep the reason, and let a person decide.
    const status = job.kind === "charge" ? "failed" : "paid";
    this.emit({ trace: job.trace, layer: "worker", title: "Gave up", detail: `${job.attempts} attempts used`, ok: false });
    return this.db.transaction(job.trace, async (db) => {
      await db.query("update jobs set state = 'dead', last_error = $2 where id = $1", [job.id, message]);
      await payments.setStatus(db, job.paymentId, status);
      await events.add(db, job.paymentId, `${job.kind} failed`, message);
    });
  }

  private async sleepUntilNextJob() {
    const [next] = await this.quiet.query<{ wait: number | null }>(`
      select extract(epoch from min(run_at) - now())::float8 * 1000 as wait from jobs where state = 'ready'`);
    if (next?.wait != null) this.timer = setTimeout(() => this.wake(), Math.max(20, next.wait + 5));
  }

  /** Housekeeping queries belong to no request, so they aren't shown in a trace. */
  private get quiet() { return this.db.read(""); }
}
