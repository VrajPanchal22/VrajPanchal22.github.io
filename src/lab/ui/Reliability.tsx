import { Check as Tick, Play, X } from "lucide-react";
import { useState } from "react";
import { lab } from "../browser/client";
import { useLab } from "../browser/useLab";
import { scenarios, type Check } from "../scenarios";
import { setView, useView } from "../view";

interface Outcome { steps: string[]; checks?: Check[]; problem?: string }

export function Reliability({ onInspect }: { onInspect: () => void }) {
  const { status } = useLab();
  const { scenario: selected } = useView();
  const [running, setRunning] = useState<string | null>(null);
  const [outcomes, setOutcomes] = useState<Record<string, Outcome>>({});
  const scenario = scenarios.find((s) => s.id === selected) ?? scenarios[0];
  const outcome = outcomes[scenario.id];

  const run = async () => {
    const { id } = scenario;
    let current: Outcome = { steps: [] };
    const update = (change: Partial<Outcome>) => { current = { ...current, ...change }; setOutcomes((all) => ({ ...all, [id]: current })); };
    setRunning(id);
    update({});
    try { update({ checks: await scenario.run(lab, (step) => update({ steps: [...current.steps, step] })) }); }
    catch (error) { update({ problem: error instanceof Error ? error.message : String(error) }); }
    setRunning(null);
  };

  return (
    <div className="grid h-full min-h-0 content-start overflow-auto sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:content-stretch">
      <ul className="divide-y divide-line border-line max-sm:border-b sm:border-r">
        {scenarios.map((s) => {
          const checks = outcomes[s.id]?.checks;
          return <li key={s.id}><button type="button" aria-pressed={s.id === scenario.id} onClick={() => setView({ scenario: s.id })} className={`flex w-full items-start gap-2 px-4 py-3 text-left text-[0.9375rem] font-semibold leading-snug transition-colors ${s.id === scenario.id ? "bg-accent-soft text-accent" : "hover:bg-bg"}`}><span className="flex-1">{s.title}</span>{checks && (checks.every((c) => c.ok) ? <Tick className="size-4 shrink-0 text-accent" aria-label="Held" /> : <X className="size-4 shrink-0 text-danger" aria-label="Did not hold" />)}</button></li>;
        })}
      </ul>
      <div className="min-w-0 p-4 sm:overflow-auto sm:p-5">
        <h4 className="text-lg font-bold leading-snug tracking-tight">{scenario.title}</h4>
        <p className="mt-1.5 text-[0.9375rem]">{scenario.what}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="chip chip-solid" disabled={status !== "ready" || running !== null} onClick={() => void run()}><Play className="size-3.5" aria-hidden="true" />{running === scenario.id ? "Running" : outcome ? "Run it again" : "Run it"}</button>
          <button type="button" className="chip" onClick={() => setView({ tab: "code", file: scenario.file })}>Read the code</button>
          {outcome?.checks && <button type="button" className="chip" onClick={onInspect}>See the trace</button>}
        </div>
        <div role="status">
          {outcome && <ol className="mt-4 list-decimal space-y-0.5 pl-5 text-[0.9375rem] text-muted">{outcome.steps.map((s) => <li key={s}>{s}</li>)}</ol>}
          {outcome?.problem && <p className="mt-3 text-[0.9375rem] text-danger">{outcome.problem}</p>}
          {outcome?.checks && (
            <table className="mt-4 w-full text-left text-[0.9375rem]">
              <caption className="sr-only">Results, read from the lab after the run</caption>
              <tbody>{outcome.checks.map((c) => <tr key={c.label} className="border-t border-line last:border-b"><th scope="row" className="py-2 pr-3 font-normal text-muted">{c.label}</th><td className="py-2 font-semibold">{c.found}</td><td className="py-2 text-right">{c.ok ? <Tick className="ml-auto size-4 text-accent" aria-label="As it should be" /> : <X className="ml-auto size-4 text-danger" aria-label="Not as it should be" />}</td></tr>)}</tbody>
            </table>
          )}
        </div>
        <p className="mt-5 text-[0.9375rem] text-muted"><strong className="text-ink">What protects it.</strong> {scenario.protects}</p>
      </div>
    </div>
  );
}
