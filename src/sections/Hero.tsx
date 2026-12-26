import type { CSSProperties } from "react";
import { layers } from "../data/layers";
import { site, stack } from "../data/site";
import { asset } from "../lib/asset";

export function Hero() {
  return (
    <section id="home" aria-labelledby="hero-title" className="hero">
      <div className="wrap grid items-end gap-x-16 gap-y-4 pb-6 pt-2 md:grid-cols-[auto_minmax(0,30rem)] md:justify-between md:pb-9 md:pt-6">
        <h1 id="hero-title"><span className="fit-name">{site.name}</span> <span className="fit-role">{site.role}</span></h1>
        <div>
          <p className="text-lg leading-normal md:text-[1.3125rem]">One feature needs four layers. I build all of them, and I stay with it after release.</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href="#experience" className="btn btn-solid">See my work</a>
            <a href={asset(site.resume)} download className="link link-head py-2">Resume</a>
          </div>
        </div>
      </div>
      <ul className="layers" aria-label="The four layers I work on">
        {layers.map((l, i) => (
          <li key={l.id} className={`wrap layer-${l.id}`} style={{ "--i": i } as CSSProperties}>
            <span className={`layer-word fit-${l.id}`}>{l.name}</span>
            <p>{stack[l.id]}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
