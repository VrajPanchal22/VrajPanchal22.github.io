import { useState } from "react";
import { ATTEMPTS, complete, FAILURE_LIMIT, type Attempt, type Behaviour, type Circuit, type Provider } from "../lib/gateway";

const options: [Behaviour, string][] = [["working", "Working"], ["busy", "Over its limit"], ["wrong-key", "Wrong key"], ["no-key", "Not set up"]];
const start: Provider[] = [{ id: "gemini", name: "Gemini", behaviour: "busy" }, { id: "openrouter", name: "OpenRouter", behaviour: "working" }, { id: "groq", name: "Groq", behaviour: "working" }];
const first = complete(start, {}, 0);
const tones: Record<Attempt["outcome"], string> = { answered: "text-good", failed: "text-bad", skipped: "text-muted" };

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
    <div className="border-2 border-ink">
      <div className="grid sm:grid-cols-3">
        {providers.map((p, i) => {
          const failures = circuits[p.id]?.failures ?? 0;
          return (
            <div key={p.id} className="p-4 sm:p-5">
              <label className="label block" htmlFor={`provider-${p.id}`}>{i + 1}. {p.name}</label>
              <select id={`provider-${p.id}`} className="field mt-2" value={p.behaviour} onChange={(e) => setProviders(providers.map((x) => (x.id === p.id ? { ...x, behaviour: e.target.value as Behaviour } : x)))}>{options.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select>
              <p className="small mt-2 text-muted">{failures ? `${failures} of ${FAILURE_LIMIT} failures before a pause` : `Pauses after ${FAILURE_LIMIT} failures in a row`}</p>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 bg-sunken px-4 py-4 sm:px-5">
        <button type="button" className="btn btn-solid" onClick={send}>Send a review request</button>
        <p className="text-muted">Request {runs}. Each provider gets up to {ATTEMPTS} attempts.</p>
      </div>
      <div role="status" className="min-h-52 p-4 sm:p-5">
        <ol className="space-y-2">{result.attempts.map((a, i) => <li key={`${runs}-${i}`} className="grid gap-x-4 sm:grid-cols-[7rem_1fr]"><span className="font-bold">{a.provider}</span><span className={tones[a.outcome]}>{a.text}{a.waitMs && <span className="text-muted">, then a wait of {a.waitMs / 1000} s</span>}</span></li>)}</ol>
        <p className="label mt-5">{result.answeredBy ? `The review uses ${result.answeredBy}'s answer.` : "Nobody answered, so the gateway reports an error."}</p>
      </div>
    </div>
  );
}
