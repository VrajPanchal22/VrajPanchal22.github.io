import { Contact } from "../sections/Contact";
import { About } from "../sections/About";
import { Experience } from "../sections/Experience";
import { Hero } from "../sections/Hero";
import { Projects } from "../sections/Projects";
import { Skills } from "../sections/Skills";

export function Home() {
  return (
    <>
      <Hero />
      <Experience />
      <Projects />
      <Skills />
      <About />
      <Contact />
    </>
  );
}
