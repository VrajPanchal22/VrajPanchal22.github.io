import { skills, type Skill } from "../data/skills";

const stack = skills.filter((s) => s.layer);
const others = skills.filter((s) => !s.layer);

/** The stack turned on its side: one column for each layer. Tests and AI belong to all of them. */
export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="py-16 md:py-24">
      <h2 id="skills-title" className="display wrap"><span className="block max-w-[18ch]">What I use, and where you can check it.</span></h2>
      <div className="mt-10 grid sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
        {stack.map((s, i) => (
          <div key={s.area} className={`layer-${s.layer} flex flex-col px-5 py-7 sm:px-8 lg:py-10 ${i === 0 ? "lg:pl-[max(var(--edge),calc((100vw-82rem)/2))]" : ""}`}>
            <h3 className="text-lg">{s.area}</h3>
            <ul className="heading mt-3 min-[22rem]:max-sm:columns-2 *:pb-1 lg:mt-5">{s.tools.map((t) => <li key={t}>{t}</li>)}</ul>
            <p className="mt-5 lg:mt-auto lg:pt-10">{s.work}</p>
            <Proof skill={s} className="mt-2 decoration-current" />
          </div>
        ))}
      </div>
      <div className="wrap mt-12 grid gap-x-20 gap-y-10 md:grid-cols-[1fr_1.35fr] lg:mt-16">
        {others.map((s) => (
          <div key={s.area} id={s.anchor}>
            <h3 className="heading">{s.area}</h3>
            <p className="mt-3">{s.work}</p>
            <p className="mt-2 text-muted">{s.tools.join(", ")}</p>
            <Proof skill={s} className="mt-2" />
          </div>
        ))}
      </div>
    </section>
  );
}

const Proof = ({ skill: { proof }, className }: { skill: Skill; className: string }) => <p><a className={`link inline-block ${className}`} href={proof.href} {...(proof.href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}>{proof.text}</a></p>;
