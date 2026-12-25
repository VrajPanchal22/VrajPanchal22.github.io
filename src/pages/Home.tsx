import { About } from "../sections/About";
import { AiDevelopment } from "../sections/AiDevelopment";
import { Contact } from "../sections/Contact";
import { Experience } from "../sections/Experience";
import { Hero } from "../sections/Hero";
import { LabSection } from "../sections/LabSection";
import { Projects } from "../sections/Projects";
import { Skills } from "../sections/Skills";

export function Home() {
  return (
    <>
      <Hero />
      <LabSection />
      <Projects />
      <Experience />
      <Skills />
      <AiDevelopment />
      <About />
      <Contact />
    </>
  );
}
