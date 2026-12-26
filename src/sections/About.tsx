import { education } from "../data/site";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="wrap pb-20 pt-4 md:pb-28">
      <h2 id="about-title" className="display max-w-[18ch]">I like owning a problem from start to finish.</h2>
      <div className="mt-8 grid gap-x-20 gap-y-10 lg:mt-12 lg:grid-cols-[1.35fr_1fr]">
        <div className="max-w-[58ch] space-y-4 text-xl leading-relaxed">
          <p>That means working out what's needed, building it, and keeping it healthy once customers rely on it. When something breaks, I find the cause before I change the code.</p>
          <p>Next, I want to take on larger parts of a product with a team that cares about how things are built.</p>
        </div>
        <div>
          <h3 className="heading">{education.title}</h3>
          <p className="mt-3">{education.school}</p>
          <p>{education.detail}</p>
          <p className="text-muted">{education.dates}</p>
        </div>
      </div>
    </section>
  );
}
