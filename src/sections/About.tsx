import { Section } from "../components/Section";
import { strengths } from "../data/site";

export function About() {
  return (
    <Section id="about" title="I like owning a problem from start to finish." className="border-t border-line">
      <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[1.15fr_1fr]">
        <div className="max-w-2xl space-y-5 text-lg">
          <p>That means working out what's needed, designing the solution, building it, and keeping it healthy once real customers rely on it.</p>
          <p>I started in 2022 as an intern, building APIs with Node.js and screens with React. Since May 2023 I've worked on fintech products at Thrivos, where a normal week can cover a Next.js page, a NestJS or .NET service, a PostgreSQL or SQL Server query and something on AWS.</p>
          <p>When something breaks, I trace it to the cause before I touch the code. When something is slow or done by hand, I like finding a simpler way to do it.</p>
          <p>In my own time I build with AI models. Next, I want to take on larger parts of a product with a team that cares about how things are built.</p>
        </div>
        <dl className="divide-y divide-line self-start border-y border-line">
          {strengths.map((s) => <div key={s.title} className="py-4"><dt className="font-bold leading-snug">{s.title}</dt><dd className="mt-1 text-[0.98rem] leading-snug text-muted">{s.proof}</dd></div>)}
        </dl>
      </div>
    </Section>
  );
}
