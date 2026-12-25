import { useState, type FormEvent } from "react";
import { Code } from "../../components/Code";
import { lab, operator, type Call } from "../browser/client";
import { useLab } from "../browser/useLab";
import { duration } from "./format";

const methods = ["GET", "POST", "PATCH", "DELETE", "PUT"];
const auth = `Authorization: ${operator.Authorization}`;
const withBody = `${auth}\nContent-Type: application/json`;
const newPayment = () => ({ headers: `${withBody}\nIdempotency-Key: ${crypto.randomUUID()}`, body: JSON.stringify({ customerId: 2, amountCents: 4250, reference: "Invoice 2001" }, null, 2) });

interface Draft { method: string; path: string; headers: string; body: string }
const examples: { label: string; draft: () => Draft }[] = [
  { label: "List payments", draft: () => ({ method: "GET", path: "/api/payments", headers: auth, body: "" }) },
  { label: "List by status", draft: () => ({ method: "GET", path: "/api/payments?status=paid", headers: auth, body: "" }) },
  { label: "Get one, with its history", draft: () => ({ method: "GET", path: "/api/payments/3", headers: auth, body: "" }) },
  { label: "Create a payment", draft: () => ({ method: "POST", path: "/api/payments", ...newPayment() }) },
  { label: "Change a reference", draft: () => ({ method: "PATCH", path: "/api/payments/1", headers: `${withBody}\nIf-Match: "2"`, body: JSON.stringify({ reference: "Invoice 1041-B" }, null, 2) }) },
  { label: "Refund a payment", draft: () => ({ method: "POST", path: "/api/payments/2/refund", headers: auth, body: "" }) },
  { label: "Delete a payment (refused)", draft: () => ({ method: "DELETE", path: "/api/payments/1", headers: auth, body: "" }) },
  { label: "No access token (401)", draft: () => ({ method: "GET", path: "/api/payments", headers: "Accept: application/json", body: "" }) },
  { label: "Read-only access (403)", draft: () => ({ method: "POST", path: "/api/payments", ...newPayment(), headers: `Authorization: Bearer demo-viewer\nContent-Type: application/json\nIdempotency-Key: any` }) },
];

const parseHeaders = (text: string) => Object.fromEntries(text.split("\n").flatMap((line) => {
  const at = line.indexOf(":");
  return at > 0 ? [[line.slice(0, at).trim(), line.slice(at + 1).trim()]] : [];
}));
const broken = (body: string) => { if (!body.trim()) return ""; try { JSON.parse(body); return ""; } catch { return "Not valid JSON. You can still send it to see how the API answers."; } };

/** A small API client. It sends exactly what is typed, mistakes included. */
export function ApiExplorer({ onInspect }: { onInspect: (trace: string) => void }) {
  const { calls, status } = useLab();
  const [draft, setDraft] = useState<Draft>(examples[0].draft);
  const [shown, setShown] = useState<string | null>(null);
  const [problem, setProblem] = useState("");
  const change = (part: Partial<Draft>) => setDraft({ ...draft, ...part });
  const call = calls.find((c) => c.trace === shown);

  async function send(event: FormEvent) {
    event.preventDefault();
    setProblem("");
    const sending = lab.send({ method: draft.method, path: draft.path, headers: parseHeaders(draft.headers), ...(draft.body.trim() && { body: draft.body }) });
    setShown(lab.getState().calls[0].trace);
    try { await sending; } catch (error) { setProblem(error instanceof Error ? error.message : String(error)); }
  }
  const open = (c: Call) => {
    setShown(c.trace);
    setDraft({ method: c.request.method, path: c.request.path, headers: Object.entries(c.request.headers).map(([k, v]) => `${k}: ${v}`).join("\n"), body: c.request.body ?? "" });
  };
  const warning = broken(draft.body);

  return (
    <div className="grid h-full min-h-0 content-start overflow-auto xl:grid-cols-2 xl:content-stretch xl:overflow-hidden">
      <form onSubmit={send} className="min-w-0 space-y-3 border-line p-4 xl:overflow-auto xl:border-r">
        <select aria-label="Load an example" className="field" value="" onChange={(e) => { setDraft(examples[Number(e.target.value)].draft()); setShown(null); }}>
          <option value="" disabled>Load an example request</option>
          {examples.map((x, i) => <option key={x.label} value={i}>{x.label}</option>)}
        </select>
        <div className="flex gap-2">
          <select aria-label="Method" className="field !w-auto font-mono !text-[0.8125rem] font-semibold" value={draft.method} onChange={(e) => change({ method: e.target.value })}>{methods.map((m) => <option key={m}>{m}</option>)}</select>
          <input aria-label="Path" className="field min-w-0 flex-1 font-mono !text-[0.8125rem]" value={draft.path} spellCheck={false} onChange={(e) => change({ path: e.target.value })} />
          <button className="chip chip-solid !min-h-10" disabled={status !== "ready"}>Send</button>
        </div>
        <label className="block text-sm font-semibold">Headers
          <textarea className="field code mt-1 resize-y !font-normal" rows={3} spellCheck={false} value={draft.headers} onChange={(e) => change({ headers: e.target.value })} />
        </label>
        <label className="block text-sm font-semibold">Body
          <textarea className="field code mt-1 resize-y !font-normal" rows={6} spellCheck={false} value={draft.body} placeholder="No body" onChange={(e) => change({ body: e.target.value })} />
        </label>
        {warning && <p className="text-sm text-signal">{warning}</p>}
        <p className="text-sm text-muted">The code is a real API. It runs in your browser instead of on a server, so these addresses only work here.</p>
      </form>

      <div className="flex min-w-0 flex-col max-xl:border-t max-xl:border-line xl:min-h-0">
        <div className="flex min-h-14 flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-4 py-2" role="status">
          {call?.response ? (
            <>
              <span className={`text-lg font-bold tabular-nums ${call.response.status < 400 ? "text-accent" : "text-danger"}`}>{call.response.status}</span>
              <span className="text-[0.9375rem] tabular-nums text-muted">{duration(call.ms!)}</span>
              <button type="button" className="link ml-auto text-[0.9375rem]" onClick={() => onInspect(call.trace)}>See what it did</button>
            </>
          ) : <span className="text-[0.9375rem] text-muted">{problem || (call ? "Waiting for the answer" : "The response appears here.")}</span>}
        </div>
        {call?.response && (
          <div className="min-h-0 flex-1 bg-sunken xl:overflow-auto">
            <pre className="code overflow-x-auto border-b border-line px-4 py-3 text-muted">{Object.entries(call.response.headers).map(([k, v]) => `${k}: ${v}`).join("\n")}</pre>
            {call.response.body === null ? <p className="p-4 text-[0.9375rem] text-muted">No body.</p> : <Code code={JSON.stringify(call.response.body, null, 2)} language="json" label="Response body" className="max-xl:max-h-96" />}
          </div>
        )}
        {calls.length > 0 && (
          <div className="mt-auto border-t border-line px-4 py-3">
            <h4 className="text-sm font-semibold">History</h4>
            <ul className="mt-1 max-h-28 overflow-auto">
              {calls.map((c) => (
                <li key={c.trace}><button type="button" aria-pressed={shown === c.trace} onClick={() => open(c)} className={`code flex w-full gap-3 rounded px-1.5 py-0.5 text-left hover:bg-accent-soft ${shown === c.trace ? "bg-accent-soft" : ""}`}><span className={c.response && c.response.status >= 400 ? "text-danger" : "text-accent"}>{c.response?.status ?? "..."}</span><span className="truncate">{c.request.method} {c.request.path}</span></button></li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
