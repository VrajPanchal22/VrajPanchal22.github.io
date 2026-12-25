import { CodeExcerpt } from "../components/Architecture";
import { ProviderFallback } from "../components/ProviderFallback";
import { Section } from "../components/Section";
import { aiStages } from "../data/site";
import { caseStudy } from "../lib/asset";

export function AiDevelopment() {
  return (
    <Section id="ai" title="AI, in two different jobs" intro="I use AI to build faster, and I build products that use AI. Those take different skills." className="border-t border-line">
      <div className="rise grid grid-cols-[minmax(0,1fr)] gap-x-14 gap-y-6 lg:grid-cols-[19rem_1fr]">
        <div>
          <h3 className="text-2xl font-bold leading-tight tracking-tight">Building with AI beside me</h3>
          <p className="mt-3 text-muted">Cursor, Claude Code and Kiro help me research, draft, refactor and debug. I review, test and understand the code before it becomes part of a product. If I can't explain it, I don't keep it.</p>
        </div>
        <table className="w-full self-start text-left max-sm:text-[0.95rem]">
          <thead><tr className="border-b border-line text-[0.95rem] text-muted"><th scope="col" className="pb-2 pr-4 font-medium"><span className="sr-only">Stage</span></th><th scope="col" className="w-[45%] pb-2 pr-4 font-medium">AI speeds up</th><th scope="col" className="w-[38%] pb-2 font-medium">I own</th></tr></thead>
          <tbody>{aiStages.map((s) => <tr key={s.stage} className="border-b border-line align-top"><th scope="row" className="py-3 pr-3 font-bold">{s.stage}</th><td className="py-3 pr-3 leading-snug text-muted">{s.ai}</td><td className="py-3 font-medium leading-snug">{s.me}</td></tr>)}</tbody>
        </table>
      </div>

      <div className="mt-20 max-w-3xl">
        <h3 className="text-2xl font-bold leading-tight tracking-tight">Building products that depend on AI</h3>
        <p className="mt-3 text-muted">A model is an outside service that can be slow, busy or wrong. My <a className="link" href={caseStudy("ai-code-review-assistant")}>AI Code Review Assistant</a> can use three providers, asks for structured answers and checks what comes back. Change how each provider behaves, then send a request to see who answers.</p>
      </div>
      <div className="mt-7 grid items-start gap-6 lg:grid-cols-[1.15fr_1fr]">
        <ProviderFallback />
        <div className="min-w-0">
          <CodeExcerpt id="fallback" className="overflow-hidden rounded-xl border border-line" />
          <p className="mt-3 text-[0.95rem] text-muted">The original, in Python. The demo follows the same rules in TypeScript, with one model for each provider. It doesn't call any AI service.</p>
        </div>
      </div>
    </Section>
  );
}
