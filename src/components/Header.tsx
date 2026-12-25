import { Download, Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { nav, site } from "../data/site";
import { asset, section } from "../lib/asset";
import { useActiveSection, useTheme } from "../lib/hooks";

const ids = nav.map((n) => n.id);

export function Header({ home }: { home: boolean }) {
  const active = useActiveSection(ids);
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = (className: string) =>
    nav.map((n) => (
      <a key={n.id} href={home ? `#${n.id}` : section(n.id)} onClick={() => setOpen(false)} aria-current={active === n.id ? "true" : undefined} className={`${className} transition-colors ${active === n.id ? "text-accent" : "text-muted hover:text-ink"}`}>
        {n.label}
      </a>
    ));

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-5 sm:px-8">
        <a href={home ? "#home" : section("home")} className="mr-auto text-lg font-bold tracking-tight [font-stretch:110%]">{site.name}</a>
        <nav aria-label="Main" className="hidden items-center lg:flex">{links("rounded-md px-3 py-2 text-[0.95rem] font-medium")}</nav>
        <a href={asset(site.resume)} download className="btn btn-solid ml-2 !min-h-10 text-[0.95rem] max-sm:hidden"><Download className="size-4" aria-hidden="true" />Resume</a>
        <button type="button" onClick={toggle} aria-label={theme === "dark" ? "Use light theme" : "Use dark theme"} className="grid size-10 place-items-center rounded-lg text-muted transition-colors hover:text-ink">
          {theme === "dark" ? <Sun className="size-5" aria-hidden="true" /> : <Moon className="size-5" aria-hidden="true" />}
        </button>
        <button ref={menuButton} type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} className="-mr-2 grid size-10 place-items-center rounded-lg lg:hidden">
          {open ? <X className="size-6" aria-hidden="true" /> : <Menu className="size-6" aria-hidden="true" />}
        </button>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label="Main" className="absolute inset-x-0 top-full border-b border-line bg-bg px-5 pb-6 pt-2 shadow-xl shadow-black/10 sm:px-8 lg:hidden">
          {links("block border-b border-line py-3.5 text-lg font-semibold")}
          <a href={asset(site.resume)} download className="btn btn-solid mt-5 w-full sm:hidden"><Download className="size-4" aria-hidden="true" />Download resume</a>
        </nav>
      )}
    </header>
  );
}
