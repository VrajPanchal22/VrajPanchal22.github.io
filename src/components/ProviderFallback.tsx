import { useState } from "react";
import { ATTEMPTS, complete, FAILURE_LIMIT, type Attempt, type Behaviour, type Circuit, type Provider } from "../lib/gateway";

const options: [Behaviour, string][] = [["working", "Working"], ["busy", "Over its limit"], ["wrong-key", "Wrong key"], ["no-key", "Not set up"]];
const start: Provider[] = [{ id: "gemini", name: "Gemini", behaviour: "busy" }, { id: "openrouter", name: "OpenRouter", behaviour: "working" }, { id: "groq", name: "Groq", behaviour: "working" }];
const first = complete(start, {}, 0);
const tones: Record<Attempt["outcome"], string> = { answered: "text-accent", failed: "text-danger", skipped: "text-muted" };

/** The visitor sets how each provider behaves. The rules in lib/gateway.ts decide the rest. */
export function ProviderFallback() {
  const [providers, setProviders] = useState(start);
  const [circuits, setCircuits] = useState<Record<string, Circuit>>(first.circuits);
  const [result, setResult] = useState(first);
  const [runs, setRuns] = useState(1);
  const send = () => {
    const next = complete(providers, circuits, Date.now());
    setCircuits(next.circuits);
    setResult(next);
    setRuns(runs + 1);
  };
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="grid divide-line max-sm:divide-y sm:grid-cols-3 sm:divide-x">
        {providers.map((p, i) => {
          const failures = circuits[p.id]?.failures ?? 0;
          return (
            <div key={p.id} className="p-4 sm:p-5">
              <label className="block font-bold" htmlFor={`provider-${p.id}`}><span className="mr-2 font-medium tabular-nums text-muted">{i + 1}</span>{p.name}</label>
              <select id={`provider-${p.id}`} className="field mt-2" value={p.behaviour} onChange={(e) => setProviders(providers.map((x) => (x.id === p.id ? { ...x, behaviour: e.target.value as Behaviour } : x)))}>{options.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select>
              <p className="mt-2 text-sm text-muted">{failures ? `${failures} of ${FAILURE_LIMIT} failures before a pause` : `Pauses after ${FAILURE_LIMIT} failures in a row`}</p>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-line bg-bg px-4 py-3 sm:px-5">
        <button type="button" className="chip chip-solid" onClick={send}>Send a review request</button>
        <p className="text-[0.95rem] text-muted">Request {runs}. Each provider gets up to {ATTEMPTS} attempts.</p>
      </div>
      <div role="status" className="min-h-52 p-4 sm:p-5">
        <ol className="space-y-2">{result.attempts.map((a, i) => <li key={`${runs}-${i}`} className="grid gap-x-4 sm:grid-cols-[7rem_1fr]"><span className="font-semibold">{a.provider}</span><span className={tones[a.outcome]}>{a.text}{a.waitMs && <span className="text-muted">, then a wait of {a.waitMs / 1000} s</span>}</span></li>)}</ol>
        <p className="mt-4 border-t border-line pt-3 font-semibold">{result.answeredBy ? `The review uses ${result.answeredBy}'s answer.` : "Nobody answered, so the gateway reports an error."}</p>
      </div>
    </div>
  );
}
