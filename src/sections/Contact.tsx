import { site } from "../data/site";
import { asset } from "../lib/asset";

export function Contact() {
  const link = "link link-head py-2 decoration-current";
  return (
    <section id="contact" aria-labelledby="contact-title" className="layer-cloud">
      <div className="wrap py-16 md:py-24">
        <h2 id="contact-title" className="display max-w-[18ch]">Have a feature that needs all four layers?</h2>
        <p className="mt-6 max-w-[48ch] text-xl leading-normal">I'm looking for full stack roles, remote or based in India.</p>
        <a href={`mailto:${site.email}?subject=${encodeURIComponent("Full stack role")}`} className="link address mt-10 inline-block lg:mt-14">{site.email}</a>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-1">
          <a href={site.linkedin} target="_blank" rel="noreferrer" className={link}>LinkedIn</a>
          <a href={site.github} target="_blank" rel="noreferrer" className={link}>GitHub</a>
          <a href={asset(site.resume)} download className={link}>Resume</a>
        </div>
      </div>
    </section>
  );
}
