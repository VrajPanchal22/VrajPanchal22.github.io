import { Section } from "../components/Section";
import { WorkMap, WorkResults } from "../components/WorkMap";
import { education, jobs } from "../data/site";

const [current, ...earlier] = jobs;

export function Experience() {
  return (
    <Section id="experience" title="My work at Thrivos" intro={current.summary} className="border-t border-line">
      <h3 className="rise mb-6 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 text-2xl font-bold leading-tight tracking-tight">{current.title}<span className="text-base font-semibold tracking-normal text-accent">{current.dates}, {current.place}</span></h3>
      <div className="rise"><WorkMap /></div>
      <div className="rise"><WorkResults /></div>
      <ol className="mt-16 space-y-10 border-t border-line pt-12">
        {earlier.map((job) => (
          <li key={job.company} className="rise grid gap-x-10 gap-y-4 md:grid-cols-[17rem_1fr]">
            <div><p className="font-semibold text-accent">{job.dates}</p><p className="text-muted">{job.place}</p></div>
            <div>
              <h3 className="text-2xl font-bold leading-tight tracking-tight">{job.title}, {job.company}</h3>
              <ul className="mt-4 max-w-2xl list-disc space-y-2 pl-5 marker:text-accent">{job.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </div>
          </li>
        ))}
        <li className="rise grid gap-x-10 gap-y-4 border-t border-line pt-10 md:grid-cols-[17rem_1fr]">
          <p className="font-semibold text-accent">{education.dates}</p>
          <div><h3 className="text-2xl font-bold leading-tight tracking-tight">{education.title}</h3><p className="mt-2 text-muted">{education.school}, {education.detail}</p></div>
        </li>
      </ol>
    </Section>
  );
}
