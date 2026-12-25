import { ArrowUpRight } from "lucide-react";
import { m } from "motion/react";
import { useRef, useState, type KeyboardEvent } from "react";
import { Code } from "../components/Code";
import { Section } from "../components/Section";
import { proofs } from "../data/proof";

export function Proof() {
  const [index, setIndex] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const proof = proofs[index];

  const onKeyDown = (e: KeyboardEvent) => {
    const last = proofs.length - 1;
    const next = { ArrowDown: index === last ? 0 : index + 1, ArrowRight: index === last ? 0 : index + 1, ArrowUp: index === 0 ? last : index - 1, ArrowLeft: index === 0 ? last : index - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setIndex(next);
    tabs.current[next]?.focus();
  };

  return (
    <Section id="proof" title="Full stack, and you can check it" intro="My work code is private, so here is a product of my own. I built every layer. Pick one to see the real code." className="border-t border-line">
      <div className="rise grid gap-6 lg:grid-cols-[22rem_1fr] lg:gap-8">
        <div role="tablist" aria-label="Layers of the product" onKeyDown={onKeyDown} className="grid grid-cols-2 content-start gap-1 lg:grid-cols-1">
          {proofs.map((p, i) => (
            <button key={p.id} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`tab-${p.id}`} aria-controls="proof-panel" aria-selected={i === index} tabIndex={i === index ? 0 : -1} onClick={() => setIndex(i)} className={`border-l-[3px] px-3 py-3 text-left sm:px-4 transition-colors ${i === index ? "border-accent bg-accent-soft" : "border-line hover:border-accent"}`}>
              <span className="block font-bold leading-snug sm:text-lg tracking-tight">{p.layer}</span>
              <span className="hidden text-[0.95rem] text-muted sm:block">{p.claim}</span>
            </button>
          ))}
        </div>
        <div id="proof-panel" role="tabpanel" aria-labelledby={`tab-${proof.id}`} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="border-b border-line px-5 py-5 sm:px-7">
            <p className="font-semibold text-accent">{proof.tool}</p>
            <p className="mt-1 text-lg leading-snug lg:min-h-[3.1rem]">{proof.look}</p>
          </div>
          <m.pre key={proof.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} tabIndex={0} aria-label={`Code from ${proof.file}`} className="flex-1 overflow-x-auto px-5 py-5 font-mono text-[0.84rem] leading-[1.65] sm:px-7 lg:min-h-[25.5rem]">
            <Code>{proof.code}</Code>
          </m.pre>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-line px-5 py-3.5 text-[0.95rem] sm:px-7">
            <span className="min-w-0 break-all text-muted">{proof.file}</span>
            <a href={proof.url} target="_blank" rel="noreferrer" className="link inline-flex items-center gap-1">Open this file on GitHub<ArrowUpRight className="size-4" aria-hidden="true" /></a>
          </div>
        </div>
      </div>
    </Section>
  );
}
