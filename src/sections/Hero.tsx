import { ArrowRight, Download } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "../components/BrandIcons";
import { VisitTrace } from "../components/VisitTrace";
import { projects } from "../data/projects";
import { site } from "../data/site";
import { asset, caseStudy } from "../lib/asset";

export function Hero() {
  return (
    <section id="home" aria-labelledby="hero-title" className="scroll-mt-8">
      <div className="mx-auto max-w-6xl px-5 pb-14 pt-10 sm:px-8 sm:pt-14 lg:pb-20 lg:pt-16">
        <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <div>
            <h1 id="hero-title" className="text-2xl font-bold leading-snug tracking-tight [font-stretch:108%] sm:text-[1.75rem]">
              {site.name}<span className="block text-accent">{site.role}</span>
            </h1>
            <p className="display mt-5 text-[clamp(2rem,3.7vw,2.9rem)] !leading-[1.1]">I engineer complete products, from the first request to production.</p>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">Web apps in React, Next.js and Angular. APIs and workers in NestJS and .NET. The PostgreSQL and SQL Server data behind them, and the AWS services they run on. 4 years of taking features from idea to production.</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a href="#lab" className="btn btn-solid">Open the engineering lab<ArrowRight className="size-4" aria-hidden="true" /></a>
              <a href={asset(site.resume)} download className="btn btn-line"><Download className="size-4" aria-hidden="true" />Resume</a>
              <a href={site.github} target="_blank" rel="noreferrer" aria-label="GitHub profile" className="btn btn-line !px-3.5"><GitHubIcon /></a>
              <a href={site.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn profile" className="btn btn-line !px-3.5"><LinkedInIcon /></a>
            </div>
            <dl className="mt-10 divide-y divide-line border-y border-line">
              <div className="grid gap-x-4 py-3 sm:grid-cols-[6rem_1fr]"><dt className="text-muted">Now</dt><dd>Building fintech products at <strong>Thrivos</strong>, since May 2023</dd></div>
              <div className="grid gap-x-4 py-3 sm:grid-cols-[6rem_1fr]"><dt className="text-muted">Built</dt><dd>{projects.map((p, i) => <span key={p.id}>{i > 0 && " and "}<a className="link" href={caseStudy(p.id)}>{p.title}</a></span>)}</dd></div>
              <div className="grid gap-x-4 py-3 sm:grid-cols-[6rem_1fr]"><dt className="text-muted">Looking for</dt><dd>Full stack roles, remote or based in India</dd></div>
            </dl>
          </div>
          <VisitTrace />
        </div>
      </div>
    </section>
  );
}
