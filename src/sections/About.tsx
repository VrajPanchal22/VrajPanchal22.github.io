import { Section } from "../components/Section";
import { education, site } from "../data/site";

const facts = [
  ["Now", "Full Stack Engineer at Thrivos"],
  ["Based in", site.location],
  ["Studied", education.title],
  ["Looking for", "Full stack engineering roles, remote or in India"],
];

export function About() {
  return (
    <Section id="about" title="I like owning a problem from start to finish." className="border-t border-line">
      <div className="rise grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
        <div className="max-w-2xl space-y-5 text-lg">
          <p>That means working out what's needed, designing the solution, building it, and keeping it healthy once real customers rely on it.</p>
          <p>I started in 2022 as an intern, building APIs with Node.js and screens with React. Since May 2023 I've worked on fintech products at Thrivos, where a normal week can cover a Next.js page, a NestJS or .NET service, a PostgreSQL or SQL Server query and something on AWS.</p>
          <p>When something breaks, I trace it to the cause before I touch the code. When something is slow or done by hand, I like finding a simpler way to do it.</p>
          <p>In my own time I build with AI models. My main project is a tool that reviews code and posts its feedback on GitHub. Next, I want to take on larger parts of a product with a team that cares about how things are built.</p>
        </div>
        <dl className="divide-y divide-line self-start border-y border-line">
          {facts.map(([term, text]) => (
            <div key={term} className="py-4"><dt className="text-[0.95rem] text-muted">{term}</dt><dd className="font-semibold">{text}</dd></div>
          ))}
        </dl>
      </div>
    </Section>
  );
}
