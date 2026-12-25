import { Download, Mail } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "../components/BrandIcons";
import { site } from "../data/site";
import { asset } from "../lib/asset";

export function Contact() {
  const line = "btn border border-on-accent/35 hover:border-on-accent hover:bg-on-accent/10";
  const solid = "btn bg-on-accent text-accent hover:bg-on-accent/90";
  return (
    <section id="contact" aria-labelledby="contact-title" className="px-3 pb-3 pt-8 sm:px-5 sm:pb-5">
      <div className="mx-auto max-w-7xl rounded-3xl bg-accent px-5 py-16 text-on-accent sm:px-12 sm:py-24 lg:px-20">
        <h2 id="contact-title" className="display max-w-3xl text-[clamp(2.25rem,5.5vw,4rem)]">Have a product to build? Let's talk.</h2>
        <p className="mt-6 max-w-xl text-lg">I'm interested in full stack engineering roles, remote or based in India. Tell me about the role or the problem, and I'll tell you how I'd approach it.</p>
        <div className="mt-9 flex flex-wrap gap-3">
          {site.email && <a href={`mailto:${site.email}?subject=${encodeURIComponent("Full stack role")}`} className={`${solid} max-[22rem]:!px-3 max-[22rem]:text-[0.9rem]`}><Mail className="size-5" aria-hidden="true" />{site.email}</a>}
          <a href={site.linkedin} target="_blank" rel="noreferrer" className={site.email ? line : solid}><LinkedInIcon />Message me on LinkedIn</a>
          <a href={site.github} target="_blank" rel="noreferrer" className={line}><GitHubIcon />GitHub</a>
          <a href={asset(site.resume)} download className={line}><Download className="size-5" aria-hidden="true" />Download resume</a>
        </div>
      </div>
    </section>
  );
}
