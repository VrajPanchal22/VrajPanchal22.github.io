import { Sparkles, UserRound } from "lucide-react";
import { Section } from "../components/Section";
import { aiStages } from "../data/site";

export function AiDevelopment() {
  return (
    <Section id="ai" title="AI-augmented development" intro="I use AI to speed up work I understand. The code, the architecture and the final technical decisions stay with me." className="border-t border-line">
      <div className="rise overflow-hidden rounded-2xl border border-line bg-surface">
        <div aria-hidden="true" className="hidden grid-cols-[8rem_1fr_1fr] md:grid">
          <span />
          <p className="flex items-center gap-2 px-6 py-4 font-bold"><Sparkles className="size-5 text-accent" />AI speeds up</p>
          <p className="flex items-center gap-2 bg-accent-soft px-6 py-4 font-bold"><UserRound className="size-5 text-accent" />I own</p>
        </div>
        <dl>
          {aiStages.map((s) => (
            <div key={s.stage} className="border-t border-line first:border-t-0 md:grid md:grid-cols-[8rem_1fr_1fr] md:first:border-t">
              <dt className="px-6 pt-5 text-xl font-bold tracking-tight md:py-5">{s.stage}</dt>
              <dd className="px-6 py-3 text-muted md:py-5"><span className="font-semibold text-ink md:sr-only">AI speeds up: </span>{s.ai}</dd>
              <dd className="bg-accent-soft px-6 py-3 font-medium md:py-5"><span className="font-semibold text-accent md:sr-only">I own: </span>{s.me}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="rise mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
        <div><h3 className="text-xl font-bold tracking-tight">Nothing goes in unread</h3><p className="mt-2 text-muted">I review, test and understand AI-assisted code before it becomes part of a product. If I can't explain it, I don't keep it.</p></div>
        <div><h3 className="text-xl font-bold tracking-tight">Tools I work with</h3><p className="mt-2 text-muted">Cursor, Claude Code and Kiro help me write, refactor and debug.</p></div>
        <div><h3 className="text-xl font-bold tracking-tight">AI inside products</h3><p className="mt-2 text-muted">I've built features on the Gemini, OpenRouter and Groq APIs, with prompts that return structured results and a fallback for when a provider fails.</p></div>
      </div>
    </Section>
  );
}
