import { nav, site } from "../data/site";
import { asset, section } from "../lib/asset";
import { useActiveSection, useTheme } from "../lib/hooks";

const ids = nav.map((n) => n.id);
const item = "py-2.5 decoration-(--service) decoration-[3px] underline-offset-[7px] hover:underline";

export function Header({ home }: { home: boolean }) {
  const active = useActiveSection(ids);
  const { theme, toggle } = useTheme();
  return (
    <header className="wrap sticky top-0 z-40 flex h-14 items-center gap-x-[clamp(0.6rem,3.4vw,1.75rem)] bg-bg font-head text-[clamp(0.8125rem,3.8vw,0.9375rem)] font-semibold md:h-16 md:text-base">
      {!home && <a href={section("home")} className="mr-auto whitespace-nowrap py-2.5 font-extrabold">{site.name}</a>}
      <nav aria-label="Main" className={`flex gap-x-[inherit] ${home ? "" : "max-md:hidden"}`}>
        {nav.map((n) => {
          const current = home && active === n.id;
          return <a key={n.id} href={home ? `#${n.id}` : section(n.id)} aria-current={current ? "true" : undefined} className={`${item} ${current ? "underline" : ""}`}>{n.label}</a>;
        })}
      </nav>
      <a href={asset(site.resume)} download className={`${item} ${home ? "ml-auto max-md:hidden" : ""}`}>Resume</a>
      <button type="button" onClick={toggle} aria-label={theme === "dark" ? "Light theme" : "Dark theme"} className={`${item} ${home ? "max-md:ml-auto" : ""}`}>
        <span className="dark:hidden">Dark</span><span className="hidden dark:inline">Light</span>
      </button>
    </header>
  );
}
