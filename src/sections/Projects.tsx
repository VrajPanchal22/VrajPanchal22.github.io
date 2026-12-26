import { ProjectImage } from "../components/ProjectImage";
import { layers } from "../data/layers";
import { projects, type Project } from "../data/projects";
import { repoCount } from "../data/github.json";
import { site } from "../data/site";
import { caseStudy } from "../lib/asset";

const [review, chatbot] = projects;

export function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="pb-16 pt-12 md:pb-24 md:pt-16">
      <h2 id="projects-title" className="wrap display"><span className="block max-w-[18ch]">Two things I built, from the screen to the database.</span></h2>
      <Review />
      <Chatbot />
      <p className="wrap mt-14 text-muted lg:mt-20">Project screens use sample data. <a className="link text-ink" href={`${site.github}?tab=repositories`} target="_blank" rel="noreferrer">All {repoCount} public repositories</a></p>
    </section>
  );
}

/** The bigger project: its screen first, then the path one review takes through the layers. */
function Review() {
  const [decision] = review.decisions;
  return (
    <article className="mt-14 lg:mt-20">
      <div className="layer-screen">
        <div className="wrap grid items-end gap-x-16 gap-y-8 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:pt-16">
          <div className="lg:self-center lg:pb-16">
            <h3 className="title-big">{review.title}</h3>
            <p className="mt-5 max-w-[46ch] text-xl leading-normal">{review.summary}</p>
            <Links project={review} />
          </div>
          <div className="bleed-right"><ProjectImage shot={review.shots[0]} sizes="(min-width: 64rem) 61rem, (min-width: 40rem) 112vw, 200vw" crop /></div>
        </div>
      </div>
      <div className="wrap pt-10 lg:pt-16">
        <div className="grid gap-x-20 gap-y-8 md:grid-cols-2">
          <div><h4 className="heading">The problem</h4><p className="mt-3 max-w-[56ch]">{review.problem[0]}</p></div>
          <div><h4 className="heading">What I built</h4><ul className="mt-3 max-w-[56ch] list-[square] space-y-1 pl-5">{review.built.map((b) => <li key={b}>{b}</li>)}</ul></div>
        </div>

        <h4 className="heading mt-14 lg:mt-20">How one review moves through the layers</h4>
        <ol className="mt-6 grid gap-x-6 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-10">
          {review.stages.map((s, i) => (
            <li key={s.id}>
              <p className={`label layer-${s.layer} flex items-baseline justify-between gap-3 px-4 py-3`}><span>{i + 1}. {s.name}</span><span className="font-normal">{s.tool}</span></p>
              <p className="mt-3 pr-4">{s.short}</p>
            </li>
          ))}
        </ol>

        <div className="mt-14 grid gap-x-20 gap-y-10 lg:mt-20 lg:grid-cols-[1.35fr_1fr]">
          <Decision decision={decision} />
          <div>
            <h4 className="heading">Tools, by layer</h4>
            <dl className="mt-4">{layers.map((l) => review.tools[l.id] && <div key={l.id} className="grid grid-cols-[6.5rem_1fr]"><dt className={`label layer-${l.id} px-3 py-3`}>{l.name}</dt><dd className="border-t border-line py-2.5 pl-4">{review.tools[l.id]}</dd></div>)}</dl>
          </div>
        </div>
      </div>
    </article>
  );
}

/** The smaller project: one stack that says what each layer does and what it is made with. */
function Chatbot() {
  const steps = ["screen", "api", "store"].map((id) => chatbot.stages.find((s) => s.id === id)!);
  return (
    <article className="wrap mt-20 lg:mt-32">
      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[1.35fr_1fr]">
        <div className="lg:order-2">
          <h3 className="title">{chatbot.title}</h3>
          <p className="mt-5 max-w-[46ch] text-xl leading-normal">{chatbot.summary}</p>
          <h4 className="heading mt-9">The problem</h4>
          <p className="mt-3">{chatbot.problem.join(" ")}</p>
          <h4 className="heading mt-8">What I built</h4>
          <ul className="mt-3 list-[square] space-y-1 pl-5">{chatbot.built.map((b) => <li key={b}>{b}</li>)}</ul>
          <Links project={chatbot} />
        </div>
        <div className="bleed">
          <ProjectImage shot={chatbot.shots[0]} sizes="(min-width: 64rem) 56rem, (min-width: 40rem) 112vw, 200vw" crop />
          <h4 className="sr-only">How it works</h4>
          <ol>
            {steps.map((s) => (
              <li key={s.id} className={`layer-${s.layer} grid gap-x-6 gap-y-1 px-5 py-4 sm:grid-cols-[6.5rem_1fr]`}>
                <p className="label sm:pt-0.5">{layers.find((l) => l.id === s.layer)!.name}</p>
                <div><p>{s.short}</p><p className="small mt-1">{chatbot.tools[s.layer]}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="mt-12 lg:mt-16"><Decision decision={chatbot.decisions[0]} wide /></div>
    </article>
  );
}

/** `wide` puts the explanation beside the decision instead of under it. */
function Decision({ decision, wide = false }: { decision: Project["decisions"][number]; wide?: boolean }) {
  return (
    <div className={wide ? "grid gap-x-16 lg:grid-cols-[1.35fr_1fr]" : ""}>
      <div><h4 className="label text-muted">One hard decision</h4>
      <p className="title mt-2 max-w-[22ch]">{decision.title}</p></div>
      <div className={wide ? "lg:pt-6" : ""}><p className="mt-4 max-w-[60ch]">{decision.text}</p>
      <p className="mt-2 max-w-[60ch] text-muted">Instead of: {decision.instead.charAt(0).toLowerCase() + decision.instead.slice(1)}</p></div>
    </div>
  );
}

function Links({ project }: { project: Project }) {
  return (
    <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
      <a href={caseStudy(project.id)} className="btn btn-solid">Read the case study<span className="sr-only"> about {project.title}</span></a>
      <a href={project.repo} target="_blank" rel="noreferrer" className="link link-head py-2 decoration-current">See the code<span className="sr-only"> for {project.title}</span></a>
    </div>
  );
}
