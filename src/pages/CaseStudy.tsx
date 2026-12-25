import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import type { ReactNode } from "react";
import { Architecture, CodeExcerpt } from "../components/Architecture";
import { GitHubIcon } from "../components/BrandIcons";
import { ProjectImage } from "../components/ProjectImage";
import { projects, type Project } from "../data/projects";
import { caseStudy, section } from "../lib/asset";

const contents = [["problem", "Problem"], ["architecture", "Architecture"], ["decisions", "Decisions"], ["challenges", "Challenges"], ["failures", "When things fail"], ["data", "Data"], ["screens", "Screens"], ["limits", "Known limits"]];

function Part({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-2 border-t border-line pt-10"><h2 id={`${id}-title`} className="text-2xl font-bold tracking-tight [font-stretch:108%] sm:text-3xl">{title}</h2><div className="mt-5">{children}</div></section>;
}

export function CaseStudy({ project }: { project: Project }) {
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  return (
    <article className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14">
      <a href={section("projects")} className="link inline-flex items-center gap-2"><ArrowLeft className="size-4" aria-hidden="true" />All projects</a>
      <header className="mt-8 grid gap-x-16 gap-y-8 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <h1 className="display text-[clamp(2rem,4vw,3rem)]">{project.title}</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">{project.summary}</p>
          <p className="mt-4 max-w-2xl"><strong>My part.</strong> {project.contribution}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={project.repo} target="_blank" rel="noreferrer" className="btn btn-solid"><GitHubIcon />See the code</a>
            {project.demo && <a href={project.demo} target="_blank" rel="noreferrer" className="btn btn-line"><ExternalLink className="size-4" aria-hidden="true" />Open the demo</a>}
          </div>
        </div>
        <dl className="divide-y divide-line self-start border-y border-line">{project.stack.map(([area, tools]) => <div key={area} className="grid grid-cols-[8.5rem_1fr] gap-4 py-3"><dt className="text-muted">{area}</dt><dd className="font-medium">{tools}</dd></div>)}</dl>
      </header>

      <div className="mt-14 grid gap-x-14 lg:grid-cols-[11rem_minmax(0,1fr)]">
        <nav aria-label="On this page" className="max-lg:hidden"><ul className="sticky top-24 space-y-1 border-l border-line">{contents.map(([id, label]) => <li key={id}><a href={`#${id}`} className="-ml-px block border-l-2 border-transparent py-1 pl-4 text-[0.95rem] text-muted hover:border-accent hover:text-accent">{label}</a></li>)}</ul></nav>
        <div className="min-w-0 space-y-14">
          <Part id="problem" title="The problem">
            <div className="max-w-2xl space-y-4">{project.problem.map((p) => <p key={p}>{p}</p>)}</div>
            <h3 className="mt-7 font-bold">What I built</h3>
            <ul className="mt-2 max-w-2xl list-disc space-y-1.5 pl-5 marker:text-accent">{project.built.map((b) => <li key={b}>{b}</li>)}</ul>
          </Part>
          <Part id="architecture" title="Architecture"><p className="mb-5 max-w-2xl text-muted">The path of one {project.id.includes("review") ? "review" : "message"}, from left to right. Choose a step to see what it does, how it fails and its code.</p><Architecture stages={project.stages} /></Part>
          <Part id="decisions" title="Decisions"><dl className="divide-y divide-line border-y border-line">{project.decisions.map((d) => <div key={d.title} className="grid gap-x-10 gap-y-1.5 py-5 md:grid-cols-[15rem_1fr]"><dt className="font-bold leading-snug">{d.title}</dt><dd><p className="text-muted">{d.text}</p><p className="mt-1.5 text-[0.95rem]"><span className="font-semibold">Instead of:</span> <span className="text-muted">{d.instead}</span></p></dd></div>)}</dl></Part>
          <Part id="challenges" title="Challenges"><div className="space-y-9">{project.challenges.map((c) => <div key={c.title}><h3 className="text-lg font-bold">{c.title}</h3><p className="mt-1.5 max-w-2xl text-muted">{c.text}</p>{c.code && <CodeExcerpt id={c.code} className="mt-4 overflow-hidden rounded-lg border border-line" />}</div>)}</div></Part>
          <Part id="failures" title="When things fail">
            <table className="w-full text-left"><thead className="text-[0.95rem] text-muted"><tr><th scope="col" className="py-2 pr-4 font-medium">What goes wrong</th><th scope="col" className="py-2 font-medium">What the system does</th></tr></thead><tbody>{project.failures.map(([problem, response]) => <tr key={problem} className="border-t border-line align-top"><th scope="row" className="py-3 pr-4 font-semibold sm:w-2/5">{problem}</th><td className="py-3 text-muted">{response}</td></tr>)}</tbody></table>
          </Part>
          <Part id="data" title="Data"><dl className="divide-y divide-line border-y border-line">{project.data.map((d) => <div key={d.table} className="grid gap-x-6 gap-y-1 py-3.5 md:grid-cols-[11rem_1fr_1fr]"><dt className="font-mono text-[0.9rem] font-semibold">{d.table}</dt><dd>{d.holds}</dd><dd className="text-muted">{d.rule}</dd></div>)}</dl></Part>
          <Part id="screens" title="Screens"><div className="space-y-8">{project.shots.map((shot) => <figure key={shot.file}><ProjectImage shot={shot} sizes="(min-width: 64rem) 50rem, 92vw" /><figcaption className="mt-2.5 text-[0.95rem] text-muted">{shot.caption}</figcaption></figure>)}</div></Part>
          <Part id="limits" title="Known limits"><ul className="max-w-2xl list-disc space-y-2 pl-5 marker:text-signal">{project.limits.map((l) => <li key={l}>{l}</li>)}</ul></Part>
          <nav aria-label="Next" className="flex flex-wrap gap-3 border-t border-line pt-10">
            <a href={caseStudy(next.id)} className="btn btn-solid max-[22rem]:!whitespace-normal">Next: {next.title}<ArrowRight className="size-4" aria-hidden="true" /></a>
            <a href={section("lab")} className="btn btn-line">Open the engineering lab</a>
          </nav>
        </div>
      </div>
    </article>
  );
}
