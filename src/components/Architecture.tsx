import { useState } from "react";
import { excerpt, type Stage } from "../data/projects";
import { Code } from "./Code";

/** The parts of a system in order. Choosing one shows its job, its failure plan and its code. */
export function Architecture({ stages }: { stages: Stage[] }) {
  const [open, setOpen] = useState(0);
  const stage = stages[open];
  const code = stage.code && excerpt(stage.code);
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface">
      <ol className="grid grid-cols-2 gap-px border-b border-line bg-line sm:flex">
        {stages.map((s, i) => (
          <li key={s.id} className="flex min-w-0 flex-1 bg-surface max-sm:odd:last:col-span-2">
            <button type="button" aria-pressed={i === open} onClick={() => setOpen(i)} className={`min-w-0 flex-1 border-b-[3px] px-3 py-3 text-left transition-colors focus-visible:-outline-offset-2 lg:px-4 ${i === open ? "border-accent bg-accent-soft" : "border-transparent hover:bg-bg"}`}>
              <span className="block text-sm tabular-nums text-muted">{i + 1}</span>
              <span className="block break-words font-bold leading-tight">{s.name}</span>
              <span className="mt-0.5 block text-sm leading-tight text-muted">{s.tool}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className={`grid ${code ? "lg:grid-cols-[1fr_1.35fr]" : ""}`}>
        <div className="space-y-5 p-5 sm:p-6" aria-live="polite">
          <div><h3 className="font-bold">What happens</h3><p className="mt-1.5 text-muted">{stage.what}</p></div>
          <div><h3 className="font-bold">If it goes wrong</h3><p className="mt-1.5 text-muted">{stage.ifItFails}</p></div>
        </div>
        {code && <CodeExcerpt id={stage.code!} className="border-line max-lg:border-t lg:border-l" />}
      </div>
    </div>
  );
}

export function CodeExcerpt({ id, className = "" }: { id: NonNullable<Stage["code"]>; className?: string }) {
  const code = excerpt(id);
  return (
    <figure className={`flex min-w-0 flex-col bg-sunken ${className}`}>
      <figcaption className="flex items-baseline justify-between gap-4 border-b border-line px-4 py-2.5 text-sm"><span className="min-w-0 truncate font-mono text-[0.8125rem] text-muted" title={code.path}>{code.path.split("/").at(-1)}</span><a className="link shrink-0" href={code.url} target="_blank" rel="noreferrer">See it on GitHub</a></figcaption>
      <Code code={code.code} language={code.language} firstLine={code.line} label={`Code from ${code.path}`} className="max-h-[26rem] flex-1" />
    </figure>
  );
}
