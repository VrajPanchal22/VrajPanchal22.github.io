import { ArrowRight } from "lucide-react";
import { GitHubIcon } from "../components/BrandIcons";
import { ProjectImage } from "../components/ProjectImage";
import { Section } from "../components/Section";
import { projects } from "../data/projects";
import { caseStudy } from "../lib/asset";

export function Projects() {
  return (
    <Section id="projects" title="Projects, with the reasoning" intro="Two products I designed and built from end to end. Each case study covers the architecture, the decisions, what can fail and what I'd still improve." className="border-t border-line">
      <div className="space-y-16 sm:space-y-24">
        {projects.map((p) => (
          <article key={p.id} className="rise">
            <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[1fr_1.15fr]">
              <div>
                <h3 className="text-3xl font-bold leading-tight tracking-tight [font-stretch:108%]">{p.title}</h3>
                <p className="mt-3 text-lg text-muted">{p.summary}</p>
                <ul className="mt-5 space-y-2 border-l-2 border-accent pl-5">{p.decisions.slice(0, 3).map((d) => <li key={d.title} className="font-medium leading-snug">{d.title}</li>)}</ul>
                <p className="mt-5 text-muted"><span className="font-semibold text-ink">Built with</span> {p.tech.join(", ")}</p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <a href={caseStudy(p.id)} className="btn btn-solid">Read the case study<ArrowRight className="size-4" aria-hidden="true" /><span className="sr-only">: {p.title}</span></a>
                  <a href={p.repo} target="_blank" rel="noreferrer" className="btn btn-line"><GitHubIcon />Code<span className="sr-only"> for {p.title}</span></a>
                </div>
              </div>
              <ProjectImage shot={p.shots[0]} sizes="(min-width: 64rem) 36rem, 92vw" className="self-start" />
            </div>
            <ol aria-label={`How ${p.title} works, step by step`} className="mt-8 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:flex">
              {p.stages.map((s, i) => <li key={s.id} className="flex min-w-0 flex-1 items-baseline gap-3 bg-surface px-4 py-3 sm:block"><span className="text-sm tabular-nums text-accent sm:block">{i + 1}</span><span className="font-semibold leading-tight sm:block">{s.name}</span><span className="text-sm leading-tight text-muted max-sm:ml-auto sm:mt-0.5 sm:block">{s.tool}</span></li>)}
            </ol>
          </article>
        ))}
      </div>
    </Section>
  );
}
