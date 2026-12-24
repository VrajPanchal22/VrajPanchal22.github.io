import { Section } from "../components/Section";
import { strengths } from "../data/site";

export function Team() {
  return (
    <Section id="team" title="What I bring to a team" className="border-t border-line">
      <ul className="grid gap-x-16 gap-y-10 md:grid-cols-2">
        {strengths.map((s) => <li key={s.title} className="rise border-l-2 border-accent pl-6"><h3 className="text-xl font-bold leading-snug tracking-tight">{s.title}</h3><p className="mt-2 text-muted">{s.proof}</p></li>)}
      </ul>
    </Section>
  );
}
