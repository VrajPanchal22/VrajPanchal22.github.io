import { Section } from "../components/Section";
import { WorkMap, WorkResults } from "../components/WorkMap";
import { education, jobs } from "../data/site";

const [current, ...earlier] = jobs;

export function Experience() {
  return (
    <Section id="experience" title="Every layer, at Thrivos" intro={current.summary} className="border-t border-line">
      <p className="rise mb-5 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 text-xl font-bold tracking-tight">{current.title}, {current.company}<span className="text-base font-semibold tracking-normal text-accent">{current.dates}, {current.place}</span></p>
      <div className="rise"><WorkMap /></div>
      <WorkResults />
      <ol className="mt-14 divide-y divide-line border-y border-line">
        {earlier.map((job) => (
          <li key={job.company} className="grid gap-x-12 gap-y-4 py-8 lg:grid-cols-[20rem_1fr]">
            <div><h3 className="text-xl font-bold leading-snug tracking-tight">{job.title}, {job.company}</h3><p className="mt-1 text-[0.95rem] font-semibold text-accent">{job.dates}, {job.place}</p></div>
            <ul className="max-w-2xl list-disc space-y-2 pl-5 marker:text-accent">{job.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </li>
        ))}
        <li className="grid gap-x-12 gap-y-2 py-8 lg:grid-cols-[20rem_1fr]">
          <div><h3 className="text-xl font-bold leading-snug tracking-tight">{education.title}</h3><p className="mt-1 text-[0.95rem] font-semibold text-accent">{education.dates}</p></div>
          <p className="text-muted">{education.school}, {education.detail}</p>
        </li>
      </ol>
    </Section>
  );
}
