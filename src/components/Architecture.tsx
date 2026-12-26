import { useState } from "react";
import { excerpt, type Stage } from "../data/projects";
import { Code } from "./Code";

/** The parts of a system in order, coloured by layer. Choosing one shows its job, its failure plan and its code. */
export function Architecture({ stages }: { stages: Stage[] }) {
  const [open, setOpen] = useState(0);
  const stage = stages[open];
  return (
    <div>
      <ol className="grid gap-1 sm:auto-cols-fr sm:grid-flow-col">
        {stages.map((s, i) => (
          <li key={s.id} className="flex min-w-0">
            <button type="button" aria-pressed={i === open} onClick={() => setOpen(i)} className={`layer-${s.layer} flex min-w-0 flex-1 items-baseline gap-3 border-b-[6px] px-3 py-3 text-left transition-colors focus-visible:relative focus-visible:z-10 sm:flex-col sm:gap-1 sm:px-4 ${i === open ? "border-ink" : "border-transparent [background-clip:padding-box]"}`}>
              <span className="label break-words [font-stretch:85%]">{i + 1}. {s.name}</span>
              <span className="small leading-tight max-sm:ml-auto max-sm:text-right">{s.tool}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className={`mt-7 grid gap-x-10 gap-y-6 ${stage.code ? "xl:grid-cols-[1fr_1.5fr]" : ""}`}>
        <div className="max-w-[60ch] space-y-5" aria-live="polite">
          <div><h3 className="label">What happens</h3><p className="mt-1">{stage.what}</p></div>
          <div><h3 className="label">If it goes wrong</h3><p className="mt-1">{stage.ifItFails}</p></div>
        </div>
        {stage.code && <CodeExcerpt id={stage.code} className="self-start" />}
      </div>
    </div>
  );
}

export function CodeExcerpt({ id, className = "" }: { id: NonNullable<Stage["code"]>; className?: string }) {
  const code = excerpt(id);
  return (
    <figure className={`flex min-w-0 flex-col bg-sunken ${className}`}>
      <figcaption className="small flex items-baseline justify-between gap-4 border-b border-line px-4 py-2.5"><span className="min-w-0 truncate font-mono text-[0.8125rem] text-muted" title={code.path}>{code.path.split("/").at(-1)}</span><a className="link shrink-0" href={code.url} target="_blank" rel="noreferrer">See it on GitHub</a></figcaption>
      <Code code={code.code} language={code.language} firstLine={code.line} label={`Code from ${code.path}`} className="max-h-[26rem] flex-1 bg-sunken" />
    </figure>
  );
}
