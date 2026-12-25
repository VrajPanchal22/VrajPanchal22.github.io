import { Check, ClipboardCopy, Eraser, Mail, Plus } from "lucide-react";
import { m } from "motion/react";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { Section } from "../components/Section";
import { samples, type Source } from "../data/fit";
import { site } from "../data/site";
import { matchJob } from "../lib/match";

const sources: Record<Source, string> = { work: "At work", project: "In a project", both: "Work and projects", resume: "On my resume" };
const FIRST = 7;
const box = "col-start-1 row-start-1 h-full w-full overflow-y-scroll whitespace-pre-wrap break-words p-5 text-base leading-[1.6] [scrollbar-gutter:stable]";

/** Copies text, including in browsers that block the clipboard API. */
async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}

export function JobFit() {
  const [text, setText] = useState(samples[0].text);
  const [showAll, setShowAll] = useState(false);
  const [note, setNote] = useState("");
  /** The first list is part of the page. Only results that appear later slide in. */
  const [changed, setChanged] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);

  const { have, missing, marks } = useMemo(() => matchJob(text), [text]);
  const total = have.length + missing.length;
  const shown = showAll ? have : have.slice(0, FIRST);
  const change = (value: string) => { setChanged(true); setText(value); setShowAll(false); setNote(""); };

  const highlighted: ReactNode[] = [];
  let at = 0;
  for (const mark of marks) {
    highlighted.push(text.slice(at, mark.start), <mark key={mark.start} className={`rounded-[3px] text-transparent ${mark.have ? "bg-accent/30" : "bg-signal/30"}`}>{text.slice(mark.start, mark.end)}</mark>);
    at = mark.end;
  }
  highlighted.push(text.slice(at), "\n");

  const summary = () => [
    `${site.name}, ${site.role}: matches ${have.length} of the ${total} things found in this job.`,
    "", ...have.map((h) => `+ ${h.name}: ${h.proof}`),
    ...(missing.length ? ["", "Not on the resume yet:", ...missing.map((g) => `- ${g.name} (closest: ${g.closest})`)] : []),
    "", site.email, "https://vrajpanchal22.github.io",
  ].join("\n");

  return (
    <Section id="fit" title="Does Vraj fit your job?" intro="Paste a job description. You'll see what I can back up, and what I haven't done yet." className="border-t border-line">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
        <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Sample jobs">
            <span className="mr-1 text-[0.95rem] text-muted">Try a sample:</span>
            {samples.map((s) => <button key={s.label} type="button" aria-pressed={text === s.text} onClick={() => change(s.text)} className={`btn !min-h-10 !px-3.5 border text-[0.95rem] ${text === s.text ? "border-accent bg-accent-soft text-accent" : "border-line bg-surface hover:border-accent"}`}>{s.label}</button>)}
          </div>
          <div className="mt-4 grid h-[27rem] overflow-hidden rounded-2xl border border-muted/50 bg-surface focus-within:border-accent">
            {/* The words are coloured by a copy of the text that sits behind the field. */}
            <div ref={backdrop} aria-hidden="true" className={`${box} pointer-events-none text-transparent`}>{highlighted}</div>
            <textarea ref={input} value={text} onChange={(e) => change(e.target.value)} onScroll={(e) => { if (backdrop.current) backdrop.current.scrollTop = e.currentTarget.scrollTop; }} maxLength={20000} spellCheck={false} aria-label="Job description" placeholder="Paste a job description here" className={`${box} relative resize-none bg-transparent text-ink placeholder:text-muted focus-visible:-outline-offset-4`} />
          </div>
          <div className="mt-3 flex items-start justify-between gap-4 text-[0.95rem] text-muted">
            <p>It stays in your browser. It looks for skills it knows, so it can miss some.</p>
            <button type="button" onClick={() => { change(""); input.current?.focus(); }} className="flex shrink-0 items-center gap-1.5 py-0.5 font-semibold text-accent hover:underline"><Eraser className="size-4" aria-hidden="true" />Clear</button>
          </div>
        </div>

        <div className="min-w-0">
          <p role="status" className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
            {total ? <>I match <span className="text-accent">{have.length} of the {total}</span> things I found in this job.</> : text.trim() ? "I couldn't find a skill I know in this text." : "Paste a job description to see the match."}
          </p>
          {!total && <p className="mt-3 text-muted">{text.trim() ? "Email it to me and I'll answer myself." : "Or pick one of the sample jobs."}</p>}

          {have.length > 0 && (
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {shown.map((item, i) => (
                <m.li key={item.name} initial={changed ? { opacity: 0, x: -10 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.28, delay: Math.min(i, 8) * 0.045 }} className="flex gap-3.5 py-3">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent text-on-accent"><Check className="size-4" strokeWidth={3} aria-hidden="true" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-baseline justify-between gap-x-4 font-bold leading-snug">{item.name}<span className="text-sm font-medium text-accent">{sources[item.source]}</span></p>
                    <p className="text-[0.95rem] leading-snug text-muted">{item.proof}{item.url && <> <a href={item.url} target="_blank" rel="noreferrer" className="link whitespace-nowrap">See it<span className="sr-only"> for {item.name}</span></a></>}</p>
                  </div>
                </m.li>
              ))}
            </ul>
          )}
          {have.length > FIRST && <button type="button" onClick={() => { setChanged(true); setShowAll(!showAll); }} aria-expanded={showAll} className="mt-3 py-1.5 font-semibold text-accent hover:underline">{showAll ? "Show fewer" : `Show ${have.length - FIRST} more`}</button>}

          {missing.length > 0 && (
            <div className="mt-5 rounded-xl bg-signal-soft px-5 py-4">
              <h3 className="font-bold">Not on my resume yet</h3>
              <ul className="mt-1.5 space-y-1.5">
                {missing.map((g) => <li key={g.name} className="flex gap-2.5 leading-snug"><Plus className="mt-0.5 size-4 shrink-0 text-signal" aria-hidden="true" /><span><span className="font-semibold">{g.name}.</span> <span className="text-muted">Closest I have: {g.closest}.</span></span></li>)}
              </ul>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {site.email && <a href={`mailto:${site.email}?subject=${encodeURIComponent("A role for you")}`} className="btn btn-solid"><Mail className="size-4" aria-hidden="true" />Email me about it</a>}
            {total > 0 && <button type="button" onClick={async () => setNote((await copy(summary())) ? "Copied. Paste it anywhere." : "Your browser blocked copying.")} className="btn btn-line"><ClipboardCopy className="size-4" aria-hidden="true" />Copy the result</button>}
            <span role="status" className="text-[0.95rem] text-muted">{note}</span>
          </div>
        </div>
      </div>
    </Section>
  );
}
