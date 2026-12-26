import { site } from "../data/site";

export function Footer() {
  return (
    <footer className="wrap layer-cloud small flex flex-wrap justify-between gap-x-8 gap-y-2 pb-10 pt-6">
      <p>© {__YEAR__} {site.name}, {site.location}</p>
      <p>Made with React and TypeScript. <a className="link" href={`${site.github}/VrajPanchal22.github.io`} target="_blank" rel="noreferrer">Source code</a></p>
    </footer>
  );
}
