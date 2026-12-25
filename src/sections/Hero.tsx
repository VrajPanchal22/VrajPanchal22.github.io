import { ArrowRight } from "lucide-react";
import { siAngular, siDocker, siDotnet, siMongodb, siNestjs, siNextdotjs, siNodedotjs, siPostgresql, siReact, siTerraform } from "simple-icons";
import { BrandIcon, GitHubIcon, LinkedInIcon } from "../components/BrandIcons";
import { ProductXray } from "../components/ProductXray";
import { site } from "../data/site";

const areas = [
  { title: "Frontend", text: "Fast, clear screens on any device", tools: "React, Next.js, Angular", icons: [siReact, siNextdotjs, siAngular] },
  { title: "Backend", text: "APIs and services that hold up", tools: "NestJS, .NET, Node.js", icons: [siNestjs, siDotnet, siNodedotjs] },
  { title: "Databases", text: "Data that stays correct", tools: "PostgreSQL, SQL Server, MongoDB", icons: [siPostgresql, siMongodb] },
  { title: "Cloud", text: "Releases that are easy to run", tools: "AWS, Docker, Terraform", icons: [siDocker, siTerraform] },
];

export function Hero() {
  return (
    <section id="home" aria-labelledby="hero-title" className="scroll-mt-20">
      <div className="mx-auto max-w-6xl px-5 pb-14 pt-10 sm:px-8 sm:pt-14 lg:pb-16 lg:pt-10">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
          <div>
            <h1 id="hero-title" className="text-2xl font-bold leading-snug tracking-tight [font-stretch:108%] sm:text-[1.75rem]">
              {site.name}<span className="block text-accent">{site.role}</span>
            </h1>
            <p className="display mt-5 text-[clamp(2rem,3.7vw,2.9rem)] !leading-[1.1]">I turn ideas into complete, working products.</p>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">Fast web apps, reliable APIs and cloud systems that are ready to grow. 4 years of taking features from idea to production.</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a href="#projects" className="btn btn-solid">View projects<ArrowRight className="size-4" aria-hidden="true" /></a>
              <a href="#contact" className="btn btn-line">Contact me</a>
              <a href={site.github} target="_blank" rel="noreferrer" aria-label="GitHub profile" className="btn btn-line !px-3.5"><GitHubIcon /></a>
              <a href={site.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn profile" className="btn btn-line !px-3.5"><LinkedInIcon /></a>
            </div>
          </div>
          <ProductXray />
        </div>
        <ul className="mt-14 grid border-t-2 border-accent sm:grid-cols-2 lg:grid-cols-4">
          {areas.map((area) => (
            <li key={area.title} className="border-b border-line py-5 sm:pr-6 lg:border-b-0 lg:pb-0">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-bold tracking-tight">{area.title}</h2>
                <span className="flex gap-3 text-accent">{area.icons.map((icon) => <BrandIcon key={icon.slug} path={icon.path} className="size-5" />)}</span>
              </div>
              <p className="mt-1.5 leading-snug">{area.text}</p>
              <p className="mt-1 text-[0.95rem] text-muted">{area.tools}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
