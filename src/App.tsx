import { LazyMotion } from "motion/react";
import { BackToTop } from "./components/BackToTop";
import { Footer } from "./sections/Footer";
import { Header } from "./components/Header";
import { About } from "./sections/About";
import { AiDevelopment } from "./sections/AiDevelopment";
import { Contact } from "./sections/Contact";
import { Experience } from "./sections/Experience";
import { GitHub } from "./sections/GitHub";
import { Hero } from "./sections/Hero";
import { JobFit } from "./sections/JobFit";
import { Projects } from "./sections/Projects";
import { Skills } from "./sections/Skills";
import { Team } from "./sections/Team";

const loadMotion = () => import("./lib/motion").then((module) => module.default);

export default function App() {
  return (
    <LazyMotion features={loadMotion} strict>
      <a href="#main" className="btn btn-solid fixed left-4 top-3 z-50 -translate-y-20 opacity-0 focus:translate-y-0 focus:opacity-100">Skip to content</a>
      <Header />
      <main id="main">
        <Hero />
        <JobFit />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <AiDevelopment />
        <GitHub />
        <Team />
        <Contact />
      </main>
      <Footer />
      <BackToTop />
    </LazyMotion>
  );
}
