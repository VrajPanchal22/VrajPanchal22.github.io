import { useEffect } from "react";
import { BackToTop } from "./components/BackToTop";
import { Header } from "./components/Header";
import { projects } from "./data/projects";
import { CaseStudy } from "./pages/CaseStudy";
import { Home } from "./pages/Home";
import { Footer } from "./sections/Footer";

/** Pages with their own address. The build writes each one to a file, so links work without a server. */
export const pages = projects.map((project) => ({
  path: `projects/${project.id}/`,
  title: `${project.title}, a case study | Vraj Panchal`,
  description: project.summary,
}));

export default function App({ path }: { path: string }) {
  const project = projects.find((p) => `projects/${p.id}/` === path);
  // Marks the moment the page responds to clicks. The hero shows it.
  useEffect(() => { performance.mark("page-ready"); }, []);
  return (
    <>
      <a href="#main" className="btn btn-solid fixed left-4 top-3 z-50 -translate-y-20 opacity-0 focus:translate-y-0 focus:opacity-100">Skip to content</a>
      <Header home={!project} />
      <main id="main">{project ? <CaseStudy project={project} /> : <Home />}</main>
      <Footer />
      <BackToTop />
    </>
  );
}
