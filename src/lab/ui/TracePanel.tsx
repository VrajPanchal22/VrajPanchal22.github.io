import { Code } from "../../components/Code";
import type { Layer, Span } from "../protocol";
import type { Call } from "../browser/client";
import { setView } from "../view";
import { duration } from "./format";
import { layers } from "./layers";

interface Props { calls: Call[]; trace: string; onTrace: (trace: string) => void; spans: Span[]; layer: Layer | null; onLayer: (layer: Layer | null) => void }

export function TracePanel({ calls, trace, onTrace, spans, layer, onLayer }: Props) {
  const info = layers.find((l) => l.id === layer);
  const shown = layer ? spans.filter((s) => s.layer === layer) : spans;
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5">
        {calls.length > 0 ? (
          <select aria-label="Request to inspect" className="field min-w-0 flex-1 !min-h-9 font-mono !text-[0.8125rem]" value={trace} onChange={(e) => onTrace(e.target.value)}>
            {calls.map((c) => <option key={c.trace} value={c.trace}>{c.request.method} {c.request.path}{c.response ? `, ${c.response.status}, ${duration(c.ms!)}` : ", waiting"}</option>)}
          </select>
        ) : <p className="py-1.5 text-[0.9375rem] text-muted">Every request you make is recorded here.</p>}
        {layer && <button type="button" className="chip" onClick={() => onLayer(null)}>Show every layer</button>}
      </div>
      {info && <p className="border-b border-line bg-accent-soft px-4 py-3 text-[0.9375rem] leading-snug"><strong>{info.name}.</strong> {info.does} <button type="button" className="link" onClick={() => setView({ tab: "code", file: info.file })}>Read its code</button></p>}
      <div className="min-h-0 flex-1 overflow-auto">
        {!spans.length ? (
          <div className="max-w-md space-y-3 p-6 text-muted">
            <p><strong className="text-ink">Take a payment to begin.</strong> You'll see each step it goes through: the checks, the rules, the SQL, the background job and the provider.</p>
            <p>The times are measured on your device.</p>
          </div>
        ) : !shown.length ? <p className="p-6 text-muted">This request never reached this layer.</p> : (
          <ol aria-label="Steps" className="divide-y divide-line">{shown.map((span) => <Step key={span.id} span={span} />)}</ol>
        )}
      </div>
    </div>
  );
}

function Step({ span }: { span: Span }) {
  const line = (
    <span className="grid min-w-0 flex-1 grid-cols-[5rem_1fr_auto] items-baseline gap-x-3 text-[0.9375rem] leading-snug">
      <span className="text-sm text-muted">{layers.find((l) => l.id === span.layer)!.name}</span>
      <span className="min-w-0"><span className={span.ok ? "font-semibold" : "font-semibold text-danger"}>{span.sql ? firstLine(span.sql) : span.title}</span>{span.detail && <span className="block break-words text-sm text-muted">{span.detail}</span>}</span>
      <span className="text-sm tabular-nums text-muted">{span.ms !== undefined && duration(span.ms)}</span>
    </span>
  );
  if (!span.sql) return <li className="flex px-4 py-2">{line}</li>;
  return (
    <li>
      <details>
        <summary className="flex cursor-pointer px-4 py-2 marker:content-none hover:bg-accent-soft [&::-webkit-details-marker]:hidden">{line}</summary>
        <div className="border-t border-line bg-sunken">
          <Code code={span.sql} language="sql" label="SQL statement" />
          {span.params && span.params.length > 0 && <p className="code px-4 pb-3 text-muted">{span.params.map((p, i) => `$${i + 1} = ${JSON.stringify(p)}`).join("   ")}</p>}
        </div>
      </details>
    </li>
  );
}
/** "INSERT into payments", so the list can be read without opening each statement. */
function firstLine(sql: string) {
  const flat = sql.replace(/\s+/g, " ");
  const verb = flat.match(/^\w+/)![0].toUpperCase();
  const table = flat.match(/\b(?:from|into|update) (customers|payments|jobs|payment_events)\b/)?.[1];
  return <span className="font-mono text-[0.8125rem]">{verb} {table} <span className="font-sans text-sm font-normal text-accent underline underline-offset-2">SQL</span></span>;
}
