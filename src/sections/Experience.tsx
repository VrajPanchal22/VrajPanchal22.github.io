import { Section } from "../components/Section";
import { education, jobs } from "../data/site";

export function Experience() {
  return (
    <Section id="experience" title="Experience and education" className="border-t border-line">
      <ol className="space-y-12">
        {jobs.map((job) => (
          <li key={job.company} className="rise grid gap-x-10 gap-y-4 md:grid-cols-[17rem_1fr]">
            <div><p className="font-semibold text-accent">{job.dates}</p><p className="text-muted">{job.place}</p></div>
            <div>
              <h3 className="text-2xl font-bold leading-tight tracking-tight">{job.title}, {job.company}</h3>
              <ul className="mt-4 max-w-2xl list-disc space-y-2 pl-5 marker:text-accent">{job.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </div>
          </li>
        ))}
        <li className="rise grid gap-x-10 gap-y-4 border-t border-line pt-12 md:grid-cols-[17rem_1fr]">
          <p className="font-semibold text-accent">{education.dates}</p>
          <div><h3 className="text-2xl font-bold leading-tight tracking-tight">{education.title}</h3><p className="mt-2 text-muted">{education.school}, {education.detail}</p></div>
        </li>
      </ol>
    </Section>
  );
}
