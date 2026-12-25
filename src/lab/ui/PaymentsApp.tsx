import { Check, ChevronDown, Pencil, X } from "lucide-react";
import { Fragment, useEffect, useState } from "react";
import type { ApiResponse, ApiError, Payment, PaymentEvent } from "../protocol";
import { lab } from "../browser/client";
import { useLab } from "../browser/useLab";
import { money, time } from "./format";
import { PaymentForm } from "./PaymentForm";

const tones: Record<Payment["status"], string> = {
  queued: "bg-signal-soft text-signal", refunding: "bg-signal-soft text-signal", paid: "bg-accent-soft text-accent",
  failed: "bg-danger-soft text-danger", refunded: "bg-sunken text-muted",
};

/** The product a customer support team would use. Everything it does goes through the API. */
export function PaymentsApp() {
  const { payments } = useLab();
  const [open, setOpen] = useState<number | null>(null);
  const [problem, setProblem] = useState("");
  const run = async (action: () => Promise<ApiResponse & { body: ApiError }>) => {
    setProblem("");
    try {
      const { body } = await action();
      if (body?.error) setProblem(body.error.message);
      return !body?.error;
    } catch (error) { setProblem(error instanceof Error ? error.message : String(error)); return false; }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PaymentForm />
      <p role="alert" className={problem ? "border-b border-line bg-danger-soft px-4 py-2 text-sm text-danger" : "sr-only"}>{problem}</p>
      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full text-left text-[0.9375rem]">
          <caption className="sr-only">Payments, newest first</caption>
          <thead className="sticky top-0 z-10 bg-surface text-sm text-muted shadow-[0_1px_0_var(--line)]">
            <tr><th scope="col" className="py-2 pl-4 pr-2 font-medium">Payment</th><th scope="col" className="px-2 py-2 text-right font-medium">Amount</th><th scope="col" className="px-2 py-2 font-medium">Status</th><th scope="col" className="py-2 pl-2 pr-4"><span className="sr-only">Details</span></th></tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <Fragment key={p.id}>
                <tr className="border-t border-line first:border-t-0">
                  <td className="max-w-0 py-2.5 pl-4 pr-2 w-full"><span className="block truncate font-semibold leading-tight">{p.reference}</span><span className="block truncate text-sm leading-tight text-muted">{p.customer}</span></td>
                  <td className="px-2 text-right tabular-nums">{money(p.amountCents)}</td>
                  <td className="px-2"><span className={`rounded px-1.5 py-0.5 text-sm font-semibold ${tones[p.status]}`}>{p.status}</span></td>
                  <td className="pl-2 pr-3"><button type="button" aria-expanded={open === p.id} aria-label={`Details of payment ${p.id}`} onClick={() => setOpen(open === p.id ? null : p.id)} className="grid size-9 place-items-center rounded text-muted hover:text-accent"><ChevronDown className={`size-4 transition-transform ${open === p.id ? "rotate-180" : ""}`} aria-hidden="true" /></button></td>
                </tr>
                {open === p.id && <tr><td colSpan={4} className="bg-bg px-4 py-3"><Details payment={p} run={run} /></td></tr>}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Details({ payment, run }: { payment: Payment; run: (action: () => Promise<ApiResponse & { body: ApiError }>) => Promise<boolean> }) {
  const [events, setEvents] = useState<PaymentEvent[]>([]);
  /** The version is remembered from when editing began. If the payment changes meanwhile, the API refuses the save. */
  const [draft, setDraft] = useState<{ text: string; version: number } | null>(null);
  const { data } = useLab();
  useEffect(() => {
    let current = true;
    lab.history(payment.id).then((p) => { if (current) setEvents(p.events ?? []); }).catch(() => {});
    return () => { current = false; };
  }, [payment.id, payment.version, data]);

  return (
    <div>
      {draft ? (
        <form className="flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (await run(() => lab.renamePayment(payment.id, draft.text, draft.version))) setDraft(null); }}>
          <input autoFocus aria-label="Reference" className="field" value={draft.text} onChange={(e) => setDraft({ ...draft, text: e.target.value })} />
          <button className="chip" aria-label="Save reference"><Check className="size-4" aria-hidden="true" /></button>
          <button type="button" className="chip" aria-label="Cancel editing" onClick={() => setDraft(null)}><X className="size-4" aria-hidden="true" /></button>
        </form>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button type="button" className="chip" onClick={() => setDraft({ text: payment.reference, version: payment.version })}><Pencil className="size-3.5" aria-hidden="true" />Edit reference</button>
          {payment.status === "paid" && <button type="button" className="chip" onClick={() => void run(() => lab.act(payment.id, "refund"))}>Refund</button>}
          {payment.status === "failed" && <button type="button" className="chip" onClick={() => void run(() => lab.act(payment.id, "retry"))}>Try again</button>}
          {payment.status === "failed" && <button type="button" className="chip" onClick={() => void run(() => lab.remove(payment.id))}>Delete</button>}
        </div>
      )}
      <ol className="mt-3 space-y-1 text-sm">
        {events.map((e) => <li key={e.id} className="flex justify-between gap-4"><span><span className="font-semibold">{e.type}</span>{e.detail && <span className="text-muted">: {e.detail}</span>}</span><time dateTime={e.createdAt} className="shrink-0 tabular-nums text-muted">{time(e.createdAt)}</time></li>)}
      </ol>
    </div>
  );
}
