import type { ReactNode } from "react";
import { Stack } from "../components/Stack";
import { layers } from "../data/layers";
import { changes, internship, thrivos, upkeep } from "../data/site";

const [first, ...others] = changes;

export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="wrap pb-16 pt-20 md:pb-24 md:pt-28">
      <h2 id="experience-title" className="display max-w-[18ch]">At Thrivos, I work on every layer.</h2>
      <Role {...thrivos}>{thrivos.summary}</Role>

      <article className="mt-14 grid gap-x-16 gap-y-7 lg:mt-20 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <Stack touched={first.touched} />
        <div>
          <h3 className="title-big max-w-[22ch]">{first.title}</h3>
          <dl className="mt-7 grid gap-x-10 gap-y-6 md:grid-cols-[1fr_1.35fr_1.35fr] lg:mt-9">
            <Fact name="Before">{first.before}</Fact>
            <Fact name="What I did">{first.did}</Fact>
            <Fact name="What changed">{first.changed}</Fact>
          </dl>
          <Tools>{first.tools}</Tools>
        </div>
      </article>

      {others.map((c) => (
        <article key={c.id} className="mt-14 grid gap-x-16 gap-y-6 lg:mt-20 lg:grid-cols-[13rem_minmax(0,1fr)]">
          <Stack touched={c.touched} />
          <div>
            <h3 className={`${c.id === "payments" ? "title" : "heading"} max-w-[32ch]`}>{c.title}</h3>
            <dl className="mt-6 grid max-w-[58rem] gap-x-10 gap-y-5 md:grid-cols-2">
              <Fact name="What I did">{c.did}</Fact>
              <Fact name="What changed">{c.changed}</Fact>
            </dl>
            <Tools>{c.tools}</Tools>
          </div>
        </article>
      ))}

      <h3 className="title mt-20 max-w-[32ch] lg:mt-28">The rest of my work, layer by layer</h3>
      <div className="mt-8">
        {upkeep.map(({ layer, items }) => (
          <div key={layer} className="grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-x-16">
            <h4 className={`label layer-${layer} px-4 py-3 lg:pt-5 lg:text-lg`}>{layers.find((l) => l.id === layer)!.name}</h4>
            <div className="space-y-7 border-line pb-10 pt-5 lg:border-t lg:pb-7 lg:pt-5">
              {items.map((item) => (
                <div key={item.title} className="grid gap-x-10 gap-y-1 md:grid-cols-[1fr_1.6fr]">
                  <h5 className="heading !text-[1.375rem]">{item.title}</h5>
                  <div><p>{item.text}</p>{item.tools && <p className="mt-0.5 text-muted">{item.tools}</p>}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-16 border-t-[3px] border-ink pt-10 lg:mt-20 lg:pt-14">
        <h3 className="title max-w-[32ch]">I started as an intern at {internship.company}.</h3>
        <Role {...internship} />
        <div className="mt-9 grid gap-x-16 gap-y-7 lg:grid-cols-[13rem_minmax(0,1fr)]">
          <Stack touched={internship.touched} />
          <dl className="grid gap-x-10 gap-y-6 md:grid-cols-3">{internship.work.map((w) => <Fact key={w.title} name={w.title}>{w.text}</Fact>)}</dl>
        </div>
      </div>
    </section>
  );
}

function Role({ title, company, dates, place, children }: { title: string; company: string; dates: string; place: string; children?: ReactNode }) {
  return (
    <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-12 gap-y-1 text-xl lg:mt-8">
      <p><strong className="font-bold">{title}, {company}</strong>{children && <><br />{children}</>}</p>
      <p className="text-lg text-muted">{dates}, {place}</p>
    </div>
  );
}

const Fact = ({ name, children }: { name: string; children: ReactNode }) => <div><dt className="label">{name}</dt><dd className="mt-1">{children}</dd></div>;
const Tools = ({ children }: { children: ReactNode }) => <p className="mt-5 text-muted">Built with {children}</p>;
