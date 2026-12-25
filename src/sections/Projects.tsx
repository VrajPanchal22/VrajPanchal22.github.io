import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { GitHubIcon } from "../components/BrandIcons";
import { ProjectDialog } from "../components/ProjectDialog";
import { ProjectImage } from "../components/ProjectImage";
import { Section } from "../components/Section";
import { projects, type Project } from "../data/projects";

function Card({ project, onOpen, featured = false }: { project: Project; onOpen: () => void; featured?: boolean }) {
  return (
    <article className={`rise group relative overflow-hidden rounded-2xl border border-line bg-surface transition-colors duration-300 hover:border-accent ${featured ? "md:col-span-2 lg:grid lg:grid-cols-[1fr_1.15fr]" : "flex flex-col"}`}>
      <div className={`flex flex-1 flex-col p-6 sm:p-8 ${featured ? "lg:py-10" : "order-2"}`}>
        <h3 className={`font-bold tracking-tight [font-stretch:108%] ${featured ? "text-3xl leading-tight" : "text-2xl leading-tight"}`}>{project.title}</h3>
        <p className="mt-3 text-muted">{project.summary}</p>
        {featured && <ul className="mt-5 list-disc space-y-1.5 pl-5 text-[1rem] marker:text-accent">{project.features.map((f) => <li key={f}>{f}</li>)}</ul>}
        <p className="mb-7 mt-5 text-[0.95rem] text-muted"><span className="font-semibold text-ink">Built with</span> {project.tech.join(", ")}</p>
        <div className="mt-auto flex flex-wrap gap-3">
          {/* The button's hit area covers the card. The code link sits above it. */}
          <button type="button" onClick={onOpen} className={`btn after:absolute after:inset-0 ${featured ? "btn-solid" : "btn-line"}`}>How I built it<ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" /><span className="sr-only">: {project.title}</span></button>
          <a href={project.repo} target="_blank" rel="noreferrer" className="btn btn-line relative z-10"><GitHubIcon />Code<span className="sr-only"> for {project.title}</span></a>
        </div>
      </div>
      <div className={`overflow-hidden bg-accent-soft ${featured ? "flex items-end pl-6 pt-6 sm:pl-10 sm:pt-10" : "order-1 px-6 pt-6 sm:px-8 sm:pt-8"}`}>
        <ProjectImage shot={project.shots[0]} sizes={featured ? "(min-width: 64rem) 38rem, 92vw" : "(min-width: 48rem) 32rem, 88vw"} className={`rounded-b-none border-b-0 object-cover object-left-top transition-transform duration-500 ease-out group-hover:-translate-y-1.5 ${featured ? "aspect-[4/3] rounded-tr-none border-r-0 lg:aspect-auto lg:h-full" : "aspect-[16/9]"}`} />
      </div>
    </article>
  );
}

export function Projects() {
  const [open, setOpen] = useState<Project | null>(null);
  return (
    <Section id="projects" title="Things I've built" intro="Two projects of my own. Open one to see the problem, my part and the decisions behind it." className="border-t border-line">
      <div className="grid gap-6 md:grid-cols-2">
        {projects.map((p, i) => <Card key={p.id} project={p} featured={i === 0 || projects.length === 2} onOpen={() => setOpen(p)} />)}
      </div>
      <ProjectDialog project={open} onClose={() => setOpen(null)} />
    </Section>
  );
}
