import type { Layer, Span } from "../protocol";
import { duration } from "./format";
import { IN_REQUEST, layers, summarize } from "./layers";

const tone = { ok: "border-accent", recovered: "border-signal", failed: "border-danger" };
const words = { ok: "", recovered: "recovered", failed: "stopped here" };

/** The path of one request. It is also how you choose which layer to inspect. */
export function Pipeline({ spans, selected, onSelect }: { spans: Span[]; selected: Layer | null; onSelect: (layer: Layer) => void }) {
  const group = (from: number, to: number, label: string) => (
    <div className="min-w-0" role="group" aria-label={label} style={{ flex: to - from }}>
      <p className="mb-1.5 truncate text-sm text-muted">{label}</p>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${to - from}, minmax(0, 1fr))` }}>
        {layers.slice(from, to).map((layer) => {
          const result = summarize(spans, layer.id);
          return (
            <button key={layer.id} type="button" aria-pressed={selected === layer.id} onClick={() => onSelect(layer.id)}
              className={`min-w-0 rounded-md border-t-[3px] bg-bg px-1.5 py-2 text-left transition-colors hover:bg-accent-soft sm:px-3 ${result ? tone[result.state] : "border-line"} ${selected === layer.id ? "!bg-accent-soft" : ""}`}>
              <span className="block truncate text-sm font-bold sm:text-[0.9375rem] leading-tight">{layer.name}</span>
              <span className="block truncate text-sm leading-tight text-muted max-sm:hidden">{layer.part}</span>
              <span className={`mt-1 block truncate text-sm tabular-nums leading-tight ${result?.state === "failed" ? "text-danger" : result?.state === "recovered" ? "text-signal" : "text-accent"}`}>{result ? words[result.state] || (result.ms ? duration(result.ms) : "done") : "\u00a0"}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
  return (
    <div className="flex gap-3 border-b border-line p-3 max-md:flex-col sm:p-4 md:gap-5">
      {group(0, IN_REQUEST, "While the customer waits")}
      {group(IN_REQUEST, layers.length, "Afterwards, in the background")}
    </div>
  );
}
