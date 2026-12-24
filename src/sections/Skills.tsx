import { useState } from "react";
import { BrandIcon } from "../components/BrandIcons";
import { Section } from "../components/Section";
import { skillGroups, type Where } from "../data/skills";

const filters: { id: "all" | Where; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "work", label: "Used at work" },
  { id: "projects", label: "Used in my projects" },
];

export function Skills() {
  const [filter, setFilter] = useState<"all" | Where>("all");
  return (
    <Section id="skills" title="Skills across the whole product" intro="Filter them to see what I've used in my jobs and what's in my own projects.">
      <div role="group" aria-label="Filter skills" className="mb-8 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button key={f.id} type="button" onClick={() => setFilter(f.id)} aria-pressed={filter === f.id} className={`btn !min-h-11 border text-[0.95rem] ${filter === f.id ? "border-accent bg-accent text-on-accent" : "border-line bg-surface hover:border-accent hover:text-accent"}`}>
            {f.label}
          </button>
        ))}
      </div>
      <div className="divide-y divide-line border-y border-line">
        {skillGroups.map((group) => (
          <div key={group.title} className="rise grid gap-x-10 gap-y-4 py-7 md:grid-cols-[17rem_1fr]">
            <div><h3 className="text-xl font-bold tracking-tight">{group.title}</h3><p className="mt-1 text-[0.95rem] leading-snug text-muted">{group.summary}</p></div>
            <ul className="flex flex-wrap content-start gap-2.5">
              {group.skills.map((s) => {
                const off = filter !== "all" && !s.where.includes(filter);
                return (
                  <li key={s.name} className={`flex items-center gap-2.5 rounded-lg border border-line bg-surface py-2 pl-3 pr-3.5 font-medium transition-opacity duration-300 ${off ? "opacity-30" : ""}`}>
                    {s.path ? <BrandIcon path={s.path} className="size-5 text-accent" /> : s.icon && <s.icon className="size-5 text-accent" aria-hidden="true" />}
                    {s.name}
                    {off && <span className="sr-only">(not in this filter)</span>}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
