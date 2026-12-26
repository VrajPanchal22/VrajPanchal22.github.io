import type { ReactNode } from "react";
import { Architecture, CodeExcerpt } from "../components/Architecture";
import { ProjectImage } from "../components/ProjectImage";
import { ProviderFallback } from "../components/ProviderFallback";
import { excerpt, projects, type Project } from "../data/projects";
import { caseStudy, section } from "../lib/asset";

const contents = [["problem", "The problem"], ["architecture", "How it works"], ["decisions", "Decisions"], ["challenges", "Hard parts"], ["failures", "When things fail"], ["data", "What it stores"], ["limits", "Known limits"]];

function Part({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section id={id} aria-labelledby={`${id}-title`}><h2 id={`${id}-title`} className="title max-w-[24ch]">{title}</h2><div className="mt-6">{children}</div></section>;
}

export function CaseStudy({ project }: { project: Project }) {
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const [mainShot, ...otherShots] = project.shots;
  const review = project.id === "ai-code-review-assistant";
  return (
    <article>
      <header className="layer-screen">
        <div className="wrap pb-10 pt-8 lg:pb-16 lg:pt-12">
          <a href={section("projects")} className="link link-head inline-block py-2 decoration-current">All projects</a>
          <h1 className="display mt-6 max-w-[18ch] lg:mt-10">{project.title}</h1>
          <div className="mt-6 grid gap-x-20 gap-y-6 lg:grid-cols-2">
            <p className="max-w-[46ch] text-xl leading-normal">{project.summary}</p>
            <div>
              <p className="max-w-[56ch]">{project.contribution}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={project.repo} target="_blank" rel="noreferrer" className="btn btn-solid">See the code</a>
                {project.demo && <a href={project.demo} target="_blank" rel="noreferrer" className="btn btn-line">Open the demo</a>}
              </div>
            </div>
          </div>
        </div>
      </header>
      <div className="wrap pb-20 pt-10 md:pb-28 lg:pt-16">
        <div className="grid items-start gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <Figure shot={mainShot} />
          <dl>{project.stack.map(([area, tools]) => <div key={area} className="border-t border-line py-3 first:border-0 first:pt-0"><dt className="label">{area}</dt><dd>{tools}</dd></div>)}</dl>
        </div>

        <div className="mt-16 grid gap-x-16 lg:mt-24 lg:grid-cols-[13rem_minmax(0,1fr)]">
          <nav aria-label="On this page" className="max-lg:hidden"><ul className="sticky top-24">{contents.map(([id, label]) => <li key={id}><a href={`#${id}`} className="label block py-1.5 decoration-(--service) decoration-[3px] underline-offset-[6px] hover:underline">{label}</a></li>)}</ul></nav>
          <div className="min-w-0 space-y-16 lg:space-y-24">
            <Part id="problem" title="The problem">
              <div className="max-w-[62ch] space-y-4 text-xl leading-relaxed">{project.problem.map((p) => <p key={p}>{p}</p>)}</div>
              <h3 className="heading mt-10">What I built</h3>
              <ul className="mt-3 max-w-[62ch] list-[square] space-y-1 pl-5">{project.built.map((b) => <li key={b}>{b}</li>)}</ul>
              {otherShots.map((shot) => <Figure key={shot.file} shot={shot} className="mt-10" />)}
            </Part>
            <Part id="architecture" title={`How one ${review ? "review" : "message"} moves through the layers`}><p className="mb-6 max-w-[62ch]">Choose a step to see what it does, how it fails and its code. The colours are the same four layers as on the home page.</p><Architecture stages={project.stages} /></Part>
            <Part id="decisions" title="What I decided, and what I turned down"><dl className="space-y-8">{project.decisions.map((d) => <div key={d.title} className="grid gap-x-10 gap-y-2 md:grid-cols-[17rem_1fr]"><dt className="heading !text-[1.375rem]">{d.title}</dt><dd className="max-w-[60ch]"><p>{d.text}</p><p className="mt-1.5 text-muted">Instead of: {d.instead.charAt(0).toLowerCase() + d.instead.slice(1)}</p></dd></div>)}</dl></Part>
            <Part id="challenges" title="The parts that were hard"><div className="space-y-10">{project.challenges.map((c) => <div key={c.title}><h3 className="heading !text-[1.375rem]">{c.title}</h3><p className="mt-2 max-w-[62ch]">{c.text}</p>{c.code && <CodeExcerpt id={c.code} className="mt-5" />}</div>)}</div></Part>
            <Part id="failures" title="What happens when things fail">
              <table className="w-full text-left"><thead><tr><th scope="col" className="label py-2 pr-4">What goes wrong</th><th scope="col" className="label py-2">What the system does</th></tr></thead><tbody>{project.failures.map(([problem, response]) => <tr key={problem} className="border-t border-line align-top"><th scope="row" className="py-3 pr-4 font-normal sm:w-2/5">{problem}</th><td className="py-3">{response}</td></tr>)}</tbody></table>
              {review && (
                <div id="fallback" className="mt-14">
                  <h3 className="heading">Try the provider fallback</h3>
                  <p className="mt-3 max-w-[62ch]">Change how each provider behaves, then send a request to see who answers. This is a simulation of the same rules in TypeScript, with one model for each provider. It doesn't call any AI service.</p>
                  <div className="mt-6"><ProviderFallback /></div>
                  <p className="mt-4"><a className="link" href={excerpt("fallback").url} target="_blank" rel="noreferrer">Read the original in Python</a></p>
                </div>
              )}
            </Part>
            <Part id="data" title="What it stores"><dl>{project.data.map((d) => <div key={d.table} className="grid gap-x-6 gap-y-1 border-t border-line py-3.5 md:grid-cols-[11rem_1fr_1fr]"><dt className="font-mono text-[0.9375rem] font-semibold leading-7">{d.table}</dt><dd>{d.holds}</dd><dd className="text-muted">{d.rule}</dd></div>)}</dl></Part>
            <Part id="limits" title="What it can't do yet"><ul className="max-w-[62ch] list-[square] space-y-2 pl-5">{project.limits.map((l) => <li key={l}>{l}</li>)}</ul></Part>
            <nav aria-label="Next"><a href={caseStudy(next.id)} className="btn btn-solid">Next: {next.title}</a></nav>
          </div>
        </div>
      </div>
    </article>
  );
}

function Figure({ shot, className = "" }: { shot: Project["shots"][number]; className?: string }) {
  return <figure className={className}><div className="bleed-right"><ProjectImage shot={shot} sizes="(min-width: 64rem) 65rem, (min-width: 40rem) 92vw, 200vw" /></div><figcaption className="small mt-3 text-muted">{shot.caption}</figcaption></figure>;
}
