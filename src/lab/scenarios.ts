import type { ApiResponse, PaymentStatus } from "./protocol.ts";
import type { LabClient } from "./browser/client.ts";

/** One thing to verify after a scenario. `found` always comes from the lab, never from this file. */
export interface Check { label: string; found: string; ok: boolean }
export interface Scenario {
  id: string;
  title: string;
  what: string;
  protects: string;
  file: string;
  run(lab: LabClient, say: (step: string) => void): Promise<Check[]>;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const status = (label: string, response: ApiResponse, expected: number): Check => ({ label, found: String(response.status), ok: response.status === expected });
const count = async (lab: LabClient, sql: string) => Number(Object.values((await lab.sql(sql)).rows[0])[0]);
const fresh = () => ({ customerId: 1 + Math.floor(Math.random() * 4), amountCents: 100 * (12 + Math.floor(Math.random() * 60)), reference: `Test ${Date.now().toString().slice(-6)}` });

async function settle(lab: LabClient, id: number): Promise<PaymentStatus> {
  for (let i = 0; i < 150; i++) {
    const { status } = await lab.history(id);
    if (status !== "queued" && status !== "refunding") return status;
    await wait(100);
  }
  throw new Error("This took too long. Try resetting the lab.");
}
const attempts = (lab: LabClient, id: number) => count(lab, `select max(attempts) from jobs where payment_id = ${id}`);
const charges = (lab: LabClient, id: number) => lab.getState().data?.provider.charges.filter((c) => c.key === `payment-${id}`).length ?? 0;
const charged = async (lab: LabClient, id: number): Promise<Check> => { await wait(150); const n = charges(lab, id); return { label: "Charges at the provider", found: String(n), ok: n === 1 }; };

export const scenarios: Scenario[] = [
  {
    id: "duplicate", title: "The same request arrives twice", file: "service",
    what: "Sends one payment twice at the same moment, like a double click or a retry on a bad connection.",
    protects: "Both requests carry the same idempotency key. The second one gets the first one's payment back. A unique constraint covers anything the code misses.",
    async run(lab, say) {
      const key = crypto.randomUUID(), payment = fresh();
      say("Sending two identical requests together");
      const both = await Promise.all([lab.createPayment(payment, key), lab.createPayment(payment, key)]);
      say("Waiting for the worker");
      await settle(lab, both[0].body.id);
      const rows = await count(lab, `select count(*)::int from payments where idempotency_key = '${key}'`);
      const answers = both.map((r) => r.status);
      return [
        { label: "Answers", found: answers.join(" and "), ok: answers.toSorted().join() === "200,202" },
        { label: "Payments saved", found: String(rows), ok: rows === 1 },
        await charged(lab, both[0].body.id),
      ];
    },
  },
  {
    id: "outage", title: "The provider goes down, then recovers", file: "worker",
    what: "Turns the payment provider off, takes a payment, and turns it back on after two failed attempts.",
    protects: "The payment is already saved, so nothing is lost. The worker waits longer after each failure, which gives the provider room to recover.",
    async run(lab, say) {
      say("Provider turned off");
      await lab.setProvider("down");
      try {
        const { body, status: code } = await lab.createPayment(fresh());
        say(`Payment ${body.id} accepted while the provider is down`);
        while (await attempts(lab, body.id) < 2) await wait(80);
        await wait(450);
        await lab.setProvider("ok");
        say("Two attempts failed. Provider turned back on");
        const end = await settle(lab, body.id), tries = await attempts(lab, body.id);
        return [
          { label: "Answer to the customer", found: String(code), ok: code === 202 },
          { label: "Payment ends as", found: end, ok: end === "paid" },
          { label: "Attempts needed", found: String(tries), ok: tries > 1 },
          await charged(lab, body.id),
        ];
      } finally { await lab.setProvider("ok"); }
    },
  },
  {
    id: "lost-reply", title: "The money moves, but the reply is lost", file: "provider",
    what: "The provider charges the customer, then the connection drops. The worker can't tell if it worked.",
    protects: "Trying again is the only way to find out, and it is safe because every attempt sends the same key. The provider recognises it and returns the first charge.",
    async run(lab, say) {
      await lab.setProvider("lose-reply");
      say("The next reply from the provider will be lost");
      const { body } = await lab.createPayment(fresh());
      say(`Payment ${body.id} sent`);
      const end = await settle(lab, body.id), tries = await attempts(lab, body.id);
      return [
        { label: "Attempts made", found: String(tries), ok: tries === 2 },
        { label: "Payment ends as", found: end, ok: end === "paid" },
        await charged(lab, body.id),
      ];
    },
  },
  {
    id: "long-outage", title: "The provider stays down", file: "worker",
    what: "Every attempt fails. The worker stops after four, about seven seconds in, and keeps the reason. Then a person tries again.",
    protects: "Retrying forever hides problems and adds load. A clear end state, with the last error saved, lets someone decide what to do.",
    async run(lab, say) {
      await lab.setProvider("down");
      try {
        const { body } = await lab.createPayment(fresh());
        say(`Payment ${body.id} is waiting. This one takes a few seconds`);
        const first = await settle(lab, body.id), tries = await attempts(lab, body.id);
        say("The worker gave up. Provider turned back on, retrying by hand");
        await lab.setProvider("ok");
        await lab.act(body.id, "retry");
        const end = await settle(lab, body.id);
        return [
          { label: "Attempts before stopping", found: String(tries), ok: tries === 4 },
          { label: "Payment after the outage", found: first, ok: first === "failed" },
          { label: "After a manual retry", found: end, ok: end === "paid" },
          await charged(lab, body.id),
        ];
      } finally { await lab.setProvider("ok"); }
    },
  },
  {
    id: "stale", title: "Two people edit the same payment", file: "repository",
    what: "Two people open one payment. Both save a new reference, one after the other.",
    protects: "Each save says which version it was based on. The second one is out of date, so it is refused instead of silently erasing the first.",
    async run(lab, say) {
      const { body } = await lab.createPayment(fresh());
      await settle(lab, body.id);
      const { version } = await lab.history(body.id);
      say(`Both people have version ${version} open`);
      const a = await lab.renamePayment(body.id, "First person's edit", version);
      const b = await lab.renamePayment(body.id, "Second person's edit", version);
      const { reference } = await lab.history(body.id);
      return [status("First save", a, 200), status("Second save", b, 412), { label: "Reference now", found: reference, ok: reference === "First person's edit" }];
    },
  },
  {
    id: "invalid", title: "Bad input that skips the form", file: "validation",
    what: "Sends a negative amount and no reference straight to the API, the way a script or an old app version could.",
    protects: "The form checks input to help people. The API runs the same rules again, because anyone can call it without the form.",
    async run(lab, say) {
      const before = await count(lab, "select count(*)::int from payments");
      say("Calling the API directly");
      const response = await lab.createPayment({ customerId: 1, amountCents: -500 });
      const after = await count(lab, "select count(*)::int from payments");
      const fields = Object.keys(response.body.error?.fields ?? {});
      return [
        status("Answer", response, 422),
        { label: "Fields named in the error", found: fields.join(", "), ok: fields.length === 2 },
        { label: "Payments saved", found: String(after - before), ok: after === before },
      ];
    },
  },
];
