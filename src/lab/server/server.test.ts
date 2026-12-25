// Starts the lab's real server against a real PostgreSQL and calls its API.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, beforeEach, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import type { ApiError, Payment, Span } from "../protocol.ts";
import { MAX_ATTEMPTS } from "./payment.worker.ts";
import { createServer, type LabServer } from "./server.ts";
import { checkPayment } from "./validation.ts";

const schema = ["schema.sql", "seed.sql"].map((file) => readFileSync(new URL(file, import.meta.url), "utf8")).join("\n");
let pg: PGlite;
let server: LabServer | undefined;
let spans: Omit<Span, "id">[] = [];
let count = 0;

before(async () => { pg = await PGlite.create(); });
after(async () => { await server?.stop(); await pg.close(); });
beforeEach(async () => {
  await server?.stop();
  await pg.exec("drop schema public cascade; create schema public;");
  spans = [];
  server = await createServer(pg, { schema, emit: (s) => spans.push(s), providerDelayMs: 5, backoffMs: 10 });
});

const good = { customerId: 1, amountCents: 4200, reference: "Invoice 9" };
async function call<T = Payment>(method: string, path: string, { body, headers = {}, token = "demo-operator" }: { body?: unknown; headers?: Record<string, string>; token?: string } = {}) {
  const trace = `t${++count}`;
  const response = await server!.handle({ method, path, headers: { ...(token && { authorization: `Bearer ${token}` }), ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) }, trace);
  return { ...response, trace, body: response.body as T, error: (response.body as ApiError | null)?.error };
}
const create = (body: unknown = good, key = `key-${++count}`) => call("POST", "/api/payments", { body, headers: { "Idempotency-Key": key } });
const number = async (sql: string) => Object.values((await pg.query<Record<string, number>>(sql)).rows[0])[0];
const until = async (done: () => Promise<boolean>) => {
  for (let i = 0; i < 300; i++) { if (await done()) return; await new Promise((r) => setTimeout(r, 10)); }
  throw new Error("Waited too long");
};
async function settled(id: number) {
  let payment!: Payment;
  await until(async () => { payment = (await call("GET", `/api/payments/${id}`)).body; return !["queued", "refunding"].includes(payment.status); });
  return payment;
}

test("a payment is saved at once and charged in the background", async () => {
  const { status, body, headers } = await create();
  assert.equal(status, 202);
  assert.equal(body.status, "queued");
  assert.equal(headers.location, `/api/payments/${body.id}`);
  assert.equal((await settled(body.id)).status, "paid");
  assert.equal(server!.provider.charges.size, 1);
});

test("one trace follows the work from the API to the provider", async () => {
  const { body, trace } = await create();
  await settled(body.id);
  const layers = new Set(spans.filter((s) => s.trace === trace).map((s) => s.layer));
  assert.deepEqual([...layers].sort(), ["api", "database", "provider", "queue", "rules", "worker"]);
});

test("the API checks input itself and names every wrong field", async () => {
  const { status, error } = await create({ customerId: 1, amountCents: -5 });
  assert.equal(status, 422);
  assert.deepEqual(Object.keys(error!.fields!).sort(), ["amountCents", "reference"]);
  assert.equal((await create("{oops")).status, 400);
  assert.equal((await create({ ...good, customerId: 999 })).error!.code, "unknown_customer");
  assert.equal(await number("select count(*)::int from payments where id > 4"), 0);
});

test("the form and the API share one set of rules", () => {
  assert.deepEqual(checkPayment({ ...good, reference: "  Invoice 9 " }), { value: good });
  for (const amountCents of [99, 500_001, 10.5, "4200", null, NaN]) assert.ok("errors" in checkPayment({ ...good, amountCents }), String(amountCents));
});

test("the same request sent twice at once creates one payment", async () => {
  const [a, b] = await Promise.all([create(good, "same"), create(good, "same")]);
  assert.deepEqual([a.status, b.status].sort(), [200, 202]);
  assert.equal(a.body.id, b.body.id);
  assert.equal(await number("select count(*)::int from payments where idempotency_key = 'same'"), 1);
  await settled(a.body.id);
  assert.equal(server!.provider.charges.size, 1);
});

test("a key can't be reused for a different payment", async () => {
  await create(good, "used");
  const { status, error } = await create({ ...good, amountCents: 100 }, "used");
  assert.deepEqual([status, error!.code], [409, "key_reused"]);
});

test("the daily limit holds, even for requests that arrive together", async () => {
  const results = await Promise.all([1, 2, 3].map(() => create({ ...good, amountCents: 400_000 })));
  assert.deepEqual(results.map((r) => r.status).sort(), [202, 202, 422]);
});

test("a short outage is retried until it works", async () => {
  server!.provider.mode = "down";
  const { body } = await create();
  await until(async () => await number("select max(attempts) from jobs where trace_id <> 'seed'") >= 2);
  server!.provider.mode = "ok";
  assert.equal((await settled(body.id)).status, "paid");
  assert.equal(server!.provider.charges.size, 1);
});

test("a long outage stops after the last attempt, and can be retried by hand", async () => {
  server!.provider.mode = "down";
  const { body } = await create();
  assert.equal((await settled(body.id)).status, "failed");
  assert.equal(await number(`select attempts from jobs where payment_id = ${body.id}`), MAX_ATTEMPTS);
  server!.provider.mode = "ok";
  assert.equal((await call("POST", `/api/payments/${body.id}/retry`)).status, 202);
  assert.equal((await settled(body.id)).status, "paid");
});

test("a lost reply doesn't charge the customer twice", async () => {
  server!.provider.mode = "lose-reply";
  const { body, trace } = await create();
  assert.equal((await settled(body.id)).status, "paid");
  assert.equal(server!.provider.charges.size, 1);
  assert.match(spans.find((s) => s.trace === trace && s.title === "Charge accepted")!.detail!, /already had/);
});

test("a change based on old data is refused", async () => {
  const rename = (reference: string, version: number) => call("PATCH", "/api/payments/1", { body: { reference }, headers: { "If-Match": `"${version}"` } });
  assert.equal((await rename("First edit", 2)).body.version, 3);
  assert.equal((await rename("Second edit", 2)).error!.code, "stale_version");
  assert.equal((await call("GET", "/api/payments/1")).body.reference, "First edit");
  assert.equal((await call("PATCH", "/api/payments/1", { body: { reference: "No version" } })).status, 428);
});

test("refunds and deletes follow the payment's state", async () => {
  assert.equal((await call("DELETE", "/api/payments/1")).status, 409);
  assert.equal((await call("POST", "/api/payments/1/refund")).status, 202);
  assert.equal((await settled(1)).status, "refunded");
  assert.equal((await call("POST", "/api/payments/1/refund")).status, 409);
  server!.provider.mode = "down";
  const { body } = await create();
  await settled(body.id);
  assert.equal((await call("DELETE", `/api/payments/${body.id}`)).status, 204);
  assert.equal((await call("GET", `/api/payments/${body.id}`)).status, 404);
  assert.equal(await number(`select count(*)::int from jobs where payment_id = ${body.id}`), 0);
});

test("access and addresses are checked", async () => {
  assert.equal((await call("GET", "/api/payments", { token: "" })).status, 401);
  assert.equal((await call("GET", "/api/payments", { token: "constructor" })).status, 401);
  assert.equal((await call("GET", "/api/payments", { token: "demo-viewer" })).status, 200);
  assert.equal((await call("DELETE", "/api/payments/1", { token: "demo-viewer" })).status, 403);
  assert.equal((await call("GET", "/api/nothing")).status, 404);
  const wrong = await call("PUT", "/api/payments");
  assert.deepEqual([wrong.status, wrong.headers.allow], [405, "GET, POST"]);
  assert.equal((await call("GET", "/api/payments/1%20or%201=1")).status, 400);
  assert.equal((await call("GET", "/api/payments?status=lost")).status, 422);
});

test("values can't change the SQL", async () => {
  const reference = "'); drop table payments; --";
  const { body } = await create({ ...good, reference });
  assert.equal(body.reference, reference);
  assert.equal((await call<Payment[]>("GET", "/api/payments")).body.length, 5);
});

test("an unexpected error doesn't leak details", async () => {
  await pg.exec("alter table payment_events rename to gone");
  const { status, error } = await create();
  assert.deepEqual([status, error!.message], [500, "Something went wrong on our side."]);
  assert.equal(await number("select count(*)::int from payments"), 4, "the half-finished payment was rolled back");
});

test("a job whose worker died is picked up again", async () => {
  await pg.exec("insert into payments (customer_id, amount_cents, reference, idempotency_key) values (1, 500, 'Orphan', 'orphan'); insert into jobs (payment_id, kind, state, attempts, locked_at, trace_id) values (5, 'charge', 'running', 1, now() - interval '1 minute', 'x')");
  assert.equal((await settled(5)).status, "paid");
});
