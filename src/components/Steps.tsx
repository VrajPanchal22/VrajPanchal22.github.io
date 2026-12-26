import type { LayerId } from "../data/layers";

/** Numbered steps. Each one carries the colour of the layer it happens in. */
export function Steps({ steps, className }: { steps: { name: string; tool: string; layer: LayerId; text: string }[]; className: string }) {
  return (
    <ol className={`mt-6 grid gap-x-6 gap-y-6 ${className}`}>
      {steps.map((s, i) => (
        <li key={s.name}>
          <p className={`label layer-${s.layer} flex items-baseline justify-between gap-3 px-4 py-3`}><span>{i + 1}. {s.name}</span><span className="font-normal">{s.tool}</span></p>
          <p className="mt-3 pr-4">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}
