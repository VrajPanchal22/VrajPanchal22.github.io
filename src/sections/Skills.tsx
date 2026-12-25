import { Section } from "../components/Section";
import github from "../data/github.json";
import { site } from "../data/site";
import { capabilities, tools, type Proof } from "../data/skills";
import { openLab } from "../lab/view";

function ProofLink({ proof }: { proof: Proof }) {
  if (proof.lab) return <button type="button" className="link text-left !font-medium" onClick={() => openLab(proof.lab!)}>{proof.text}</button>;
  return <a className="link !font-medium" href={proof.url ?? proof.page} {...(proof.url && { target: "_blank", rel: "noreferrer" })}>{proof.text}</a>;
}

export function Skills() {
  return (
    <Section id="skills" title="Skills you can check" intro="Each one has something to try, code to read, and where I've done it at work." className="border-t border-line">
      <div className="divide-y divide-line border-y border-line">
        {capabilities.map((c) => (
          <div key={c.title} className="rise grid gap-x-10 gap-y-5 py-8 lg:grid-cols-[19rem_1fr]">
            <div><h3 className="text-2xl font-bold leading-tight tracking-tight">{c.title}</h3><p className="mt-2 leading-snug text-muted">{c.claim}</p></div>
            <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-3">
              <div><dt className="text-[0.95rem] text-muted">Try it</dt><dd className="mt-1 leading-snug">{c.here.map((p) => <ProofLink key={p.text} proof={p} />)}</dd></div>
              <div><dt className="text-[0.95rem] text-muted">Read the code</dt><dd className="mt-1"><ul className="space-y-1.5 leading-snug">{c.code.map((p) => <li key={p.text}><ProofLink proof={p} /></li>)}</ul></dd></div>
              <div><dt className="text-[0.95rem] text-muted">On the job</dt><dd className="mt-1 leading-snug">{c.work}</dd></div>
            </dl>
          </div>
        ))}
      </div>

      <h3 className="mt-16 text-2xl font-bold tracking-tight">Every tool, and where I've used it</h3>
      <table className="mt-5 w-full text-left max-md:block">
        <thead className="text-[0.95rem] text-muted max-md:sr-only"><tr className="border-b border-line"><th scope="col" className="w-[19rem] pb-2 font-medium">Area</th><th scope="col" className="w-[26rem] pb-2 pr-8 font-medium">At work</th><th scope="col" className="pb-2 font-medium">In my own projects</th></tr></thead>
        <tbody className="max-md:block">
          {tools.map((t) => (
            <tr key={t.area} className="border-b border-line align-top max-md:block max-md:py-3">
              <th scope="row" className="font-bold max-md:block md:py-3">{t.area}</th>
              <td className="max-md:block md:py-3 md:pr-8"><span className="text-muted md:hidden">At work: </span>{t.work.join(", ")}</td>
              <td className="max-md:block md:py-3"><span className="text-muted md:hidden">My projects: </span>{t.projects.join(", ")}{t.listed && <span className="block text-muted">Also on my resume: {t.listed.join(", ")}</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-8 text-muted">My public code is mostly {github.languages.slice(0, 3).map((l) => l.name).join(", ").replace(/, ([^,]*)$/, " and $1")}. C#, Angular and Terraform are in private company code, so I can talk you through that work but not show it. <a className="link" href={`${site.github}?tab=repositories`} target="_blank" rel="noreferrer">See all {github.repoCount} public repositories</a></p>
    </Section>
  );
}
