import { GitHubIcon } from "../components/BrandIcons";
import { Section } from "../components/Section";
import github from "../data/github.json";
import { site } from "../data/site";

const levels = ["fill-line", "fill-accent/35", "fill-accent/60", "fill-accent/80", "fill-accent"];
const level = (n: number) => (n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 10 ? 3 : 4);
const bars = ["bg-accent", "bg-accent/60", "bg-accent/35", "bg-accent/20"];
const longDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function GitHub() {
  const weeks = github.weeks as [string, number][][];
  return (
    <Section id="github" title="On GitHub" intro="Public work only. What I build at Thrivos isn't counted here." className="border-t border-line">
      <div className={`rise grid gap-x-16 gap-y-12 ${site.showContributions ? "lg:grid-cols-[1.7fr_1fr]" : "max-w-2xl"}`}>
        {site.showContributions && <div className="min-w-0">
          <h3 className="font-bold">{github.contributions} public contributions in the past year</h3>
          <div className="mt-4 overflow-x-auto pb-2" tabIndex={0} role="img" aria-label={`Calendar of ${github.contributions} public contributions over the past year`}>
            <svg viewBox={`0 0 ${weeks.length * 13} 91`} className="w-full min-w-[40rem]" aria-hidden="true">
              {weeks.map((week, x) => week.map(([date, count]) => (
                <rect key={date} x={x * 13} y={new Date(`${date}T00:00:00Z`).getUTCDay() * 13} width="10.500" height="10.500" rx="2.500" className={levels[level(count)]} />
              )))}
            </svg>
          </div>
        </div>}
        <div>
          <h3 className="font-bold">Languages in my public code</h3>
          <div aria-hidden="true" className="mt-4 flex h-3 gap-0.5 overflow-hidden rounded-full">{github.languages.map((l, i) => <span key={l.name} style={{ width: `${l.share}%` }} className={bars[Math.min(i, 3)]} />)}</div>
          <ul className="mt-4 space-y-1.5">{github.languages.map((l, i) => <li key={l.name} className="flex items-center gap-2.5"><span aria-hidden="true" className={`size-3 rounded-sm ${bars[Math.min(i, 3)]}`} />{l.name}<span className="ml-auto tabular-nums text-muted">{l.share.toFixed(1)}%</span></li>)}</ul>
          <p className="mt-3 text-[0.95rem] text-muted">By amount of code, without notebooks, HTML and CSS.</p>
        </div>
      </div>
      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
        <a href={`${site.github}?tab=repositories`} target="_blank" rel="noreferrer" className="btn btn-line"><GitHubIcon />See all {github.repoCount} repositories</a>
        <p className="text-[0.95rem] text-muted">Updated from GitHub on {longDate(github.fetchedAt)}.</p>
      </div>
    </Section>
  );
}
