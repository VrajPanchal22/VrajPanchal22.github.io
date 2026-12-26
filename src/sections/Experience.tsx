import type { ReactNode } from "react";
import { Stack } from "../components/Stack";
import { Steps } from "../components/Steps";
import { layers } from "../data/layers";
import { causes, internship, mainStory, routine, stories, thrivos, upkeep } from "../data/site";

const [mobile, ...pair] = stories;
const beside = "grid gap-x-16 lg:grid-cols-[13rem_minmax(0,1fr)]";

export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="wrap pb-16 pt-20 md:pb-24 md:pt-28">
      <h2 id="experience-title" className="display max-w-[18ch]">At Thrivos, I work on every layer.</h2>
      <Role {...thrivos}>{thrivos.summary}</Role>

      <article className="mt-14 lg:mt-20">
        <div className={`${beside} gap-y-7`}>
          <Stack touched={mainStory.touched} />
          <div>
            <h3 className="title-big max-w-[22ch]">{mainStory.title}</h3>
            <dl className="mt-7 grid gap-x-10 gap-y-6 md:grid-cols-3 lg:mt-9">{mainStory.facts.map((f) => <Fact key={f.name} name={f.name}>{f.text}</Fact>)}</dl>
          </div>
        </div>
        <h4 className="heading mt-12 lg:mt-14">How one record gets through</h4>
        <Steps className="sm:grid-cols-2 lg:grid-cols-4" steps={mainStory.path} />
        <Tools>{mainStory.tools}</Tools>
      </article>

      <article className={`${beside} mt-16 gap-y-6 lg:mt-24`}>
        <Stack touched={mobile.touched} />
        <div>
          <h3 className="title max-w-[32ch]">{mobile.title}</h3>
          <dl className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-[1fr_1.35fr_1fr]">{mobile.facts.map((f) => <Fact key={f.name} name={f.name}>{f.text}</Fact>)}</dl>
          <Tools>{mobile.tools}</Tools>
        </div>
      </article>

      <div className="mt-16 grid gap-x-16 gap-y-16 lg:mt-24 lg:grid-cols-2">
        {pair.map((s) => (
          <article key={s.id}>
            <Stack touched={s.touched} flat />
            <h3 className="title mt-6 max-w-[24ch] lg:text-[2.75rem]">{s.title}</h3>
            <dl className="mt-6 space-y-5">{s.facts.map((f) => <Fact key={f.name} name={f.name}>{f.text}</Fact>)}</dl>
            <Tools>{s.tools}</Tools>
          </article>
        ))}
      </div>

      <h3 className="title mt-20 max-w-[32ch] lg:mt-28">What my weeks look like</h3>
      <dl className="mt-8 border-b border-line">
        {routine.map((r) => (
          <div key={r.when} className="grid gap-x-16 gap-y-1 border-t border-line py-5 md:grid-cols-[13rem_minmax(0,1fr)]">
            <dt className="heading !text-[1.375rem]">{r.when}</dt>
            <dd className="max-w-[62ch]">{r.what}</dd>
          </div>
        ))}
      </dl>

      <h3 className="title mt-20 max-w-[28ch] lg:mt-28">When something breaks, I look for the cause first</h3>
      <div className="mt-8 grid gap-x-12 gap-y-10 md:grid-cols-3">
        {causes.map((c) => (
          <article key={c.title} className="flex flex-col border-t-[3px] border-ink pt-5">
            <h4 className="heading !text-[1.5rem]">{c.title}</h4>
            <dl className="mt-4 space-y-4"><Fact name="The cause">{c.cause}</Fact><Fact name="The fix">{c.fix}</Fact></dl>
          </article>
        ))}
      </div>

      <h3 className="title mt-20 max-w-[32ch] lg:mt-28">The rest of my work, layer by layer</h3>
      <div className="mt-8">
        {upkeep.map(({ layer, items }) => (
          <div key={layer} className="grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-x-16">
            <h4 className={`label layer-${layer} px-4 py-3 lg:pt-5 lg:text-lg`}>{layers.find((l) => l.id === layer)!.name}</h4>
            <div className="space-y-7 border-line pb-10 pt-5 lg:border-t lg:pb-7 lg:pt-5">
              {items.map((item) => (
                <div key={item.title} className="grid gap-x-10 gap-y-1 md:grid-cols-[1fr_1.9fr]">
                  <h5 className="heading !text-[1.375rem]">{item.title}</h5>
                  <div><p>{item.text}</p>{item.tools && <p className="mt-0.5 text-muted">{item.tools}</p>}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-16 border-t-[3px] border-ink pt-10 lg:mt-24 lg:pt-14">
        <h3 className="title max-w-[32ch]">I started as an intern at {internship.company}.</h3>
        <Role {...internship} />
        <div className={`${beside} mt-9 gap-y-7`}>
          <Stack touched={internship.touched} />
          <dl className="grid gap-x-10 gap-y-6 md:grid-cols-3">{internship.work.map((w) => <Fact key={w.title} name={w.title}>{w.text}</Fact>)}</dl>
        </div>
      </div>
    </section>
  );
}

function Role({ title, company, dates, place, children }: { title: string; company: string; dates: string; place: string; children?: ReactNode }) {
  return (
    <div className="mt-6 grid gap-x-12 gap-y-1 text-xl md:grid-cols-[minmax(0,1fr)_auto] md:items-baseline lg:mt-8">
      <p><strong className="font-bold">{title}, {company}</strong></p>
      <p className="text-lg text-muted">{dates}, {place}</p>
      {children && <p className="max-w-[56ch]">{children}</p>}
    </div>
  );
}

const Fact = ({ name, children }: { name: string; children: ReactNode }) => <div><dt className="label">{name}</dt><dd className="mt-1">{children}</dd></div>;
const Tools = ({ children }: { children: ReactNode }) => <p className="mt-5 text-muted">Built with {children}</p>;
