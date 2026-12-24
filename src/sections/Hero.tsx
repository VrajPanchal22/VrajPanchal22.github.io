import { ArrowRight } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "../components/BrandIcons";
import { RequestDemo } from "../components/RequestDemo";
import { site } from "../data/site";

export function Hero() {
  return (
    <section id="home" aria-labelledby="hero-title" className="scroll-mt-20">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-10 sm:px-8 sm:pt-16 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[1.08fr_1fr] lg:gap-14 lg:py-12">
        <div>
          <h1 id="hero-title" className="text-2xl font-bold leading-snug tracking-tight [font-stretch:108%] sm:text-[1.75rem]">
            {site.name}<span className="block text-accent">{site.role}</span>
          </h1>
          <p className="display mt-6 text-[clamp(2.5rem,5.6vw,4.125rem)]">I turn ideas into complete, working products.</p>
          <p className="mt-6 max-w-lg text-xl leading-relaxed text-muted">Fast web apps, reliable APIs and cloud systems that are ready to grow. 4 years of taking features from idea to production.</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#projects" className="btn btn-solid">View projects<ArrowRight className="size-4" aria-hidden="true" /></a>
            <a href="#contact" className="btn btn-line">Contact me</a>
            <a href={site.github} target="_blank" rel="noreferrer" aria-label="GitHub profile" className="btn btn-line !px-3.5"><GitHubIcon /></a>
            <a href={site.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn profile" className="btn btn-line !px-3.5"><LinkedInIcon /></a>
          </div>
        </div>
        <div>
          <p className="mb-4 text-lg font-semibold">Press the button and follow it through the stack.</p>
          <RequestDemo />
        </div>
      </div>
    </section>
  );
}
