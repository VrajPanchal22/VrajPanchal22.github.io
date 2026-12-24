import { site } from "../data/site";

export function Footer() {
  return (
    <footer className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
      <div><p className="font-semibold">From the first idea to the live product.</p><p className="text-[0.95rem] text-muted">© {__YEAR__} {site.name}</p></div>
      <ul className="flex gap-6">
        <li><a className="link" href={site.github} target="_blank" rel="noreferrer">GitHub</a></li>
        <li><a className="link" href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li>
        {site.email && <li><a className="link" href={`mailto:${site.email}`}>Email</a></li>}
      </ul>
    </footer>
  );
}
