import { Layers2, X } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { siDocker, siNestjs, siNextdotjs, siPostgresql, siPython, siRedis } from "simple-icons";
import { BrandIcon } from "./BrandIcons";

interface Row { height: string; front: ReactNode; layer: string; text: string; detail: string; icon: { path: string } }

const issue = (level: string, line: number, text: string) => (
  <><p className="text-[0.8rem] text-muted"><span className="mr-2 rounded bg-line px-1.5 py-0.5 font-mono text-ink">{level}</span>line {line}</p><p className="mt-1 truncate font-medium">{text}</p></>
);

/** Each row pairs a part of the screen with what runs underneath it. Names match the public repository. */
const rows: Row[] = [
  { height: "h-14", layer: "Frontend", text: "Next.js page", detail: "", icon: siNextdotjs, front: <p className="flex justify-between"><span className="font-bold">AI Code Review</span><span className="text-[0.9rem] text-muted">Dashboard</span></p> },
  { height: "h-[5.25rem]", layer: "Backend", text: "NestJS answers each request", detail: "GET /api/prs/:id/review", icon: siNestjs, front: <><p className="text-xl font-bold tracking-tight">AI review</p><p className="text-[0.9rem] text-muted">Status: <span className="font-semibold text-accent">completed</span></p></> },
  { height: "h-[6.25rem]", layer: "AI service", text: "Python asks Gemini, with two backups", detail: "POST /analyze-pr", icon: siPython, front: <><p className="font-semibold">Summary</p><p className="line-clamp-2 text-[0.95rem] leading-snug text-muted">The change adds a retry and keeps the code readable. Two things need attention before merging.</p></> },
  { height: "h-[5.25rem]", layer: "Database", text: "PostgreSQL stores every finding", detail: "table review_issues", icon: siPostgresql, front: issue("warning", 58, "The retry loop has no upper limit.") },
  { height: "h-[5.25rem]", layer: "Background work", text: "A Redis queue retries failed reviews", detail: "attempts: 3", icon: siRedis, front: issue("info", 74, "The delay is calculated in two places.") },
  { height: "h-[5.25rem]", layer: "Cloud", text: "Docker packs it all to run anywhere", detail: "Dockerfile.all-in-one", icon: siDocker, front: issue("warning", 12, "The failure case is not tested.") },
];

const SWEEP_MS = 4600;

/** A real product screen with a glass bar that shows the layers underneath. */
export function ProductXray() {
  const [open, setOpen] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const stopSweep = useRef(() => {});

  // One short sweep when the screen first comes into view, so people notice there is something underneath.
  useEffect(() => {
    const el = stage.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now() + 700;
      const step = (now: number) => {
        const t = Math.min(Math.max((now - start) / SWEEP_MS, 0), 1);
        // Up to the top, down to the bottom, then back to the middle.
        el.style.setProperty("--y", `${45 - 38 * Math.sin(t * Math.PI * 2)}%`);
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }, { threshold: 0.6 });
    observer.observe(el);
    const stop = () => { observer.disconnect(); cancelAnimationFrame(frame); };
    stopSweep.current = stop;
    return stop;
  }, []);

  const move = (e: PointerEvent<HTMLDivElement>) => {
    stopSweep.current();
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--y", `${e.clientY - box.top}px`);
  };

  return (
    <figure className="min-w-0">
      <div className="mb-3.5 flex items-center justify-between gap-4">
        <p id="xray-title" className="text-lg font-semibold leading-snug">Move over my app to look inside.</p>
        <button type="button" onClick={() => { stopSweep.current(); setOpen(!open); }} aria-pressed={open} className="btn btn-line shrink-0 !min-h-11 !px-3.5 text-[0.95rem]">
          {open ? <X className="size-4" aria-hidden="true" /> : <Layers2 className="size-4" aria-hidden="true" />}{open ? "Hide layers" : "Show all"}
        </button>
      </div>
      <div ref={stage} role="group" aria-labelledby="xray-title" onPointerMove={move} onPointerDown={move} className={`xray relative cursor-ns-resize touch-pan-y select-none overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_24px_60px_-30px_rgb(0_0_0/0.4)] ${open ? "xray-open" : ""}`}>
        <div aria-hidden={open} className="divide-y divide-line">
          {rows.map((r) => <div key={r.layer} className={`flex flex-col justify-center px-5 sm:px-6 ${r.height}`}>{r.front}</div>)}
        </div>
        <div aria-hidden={!open} className="xray-inside absolute inset-0 divide-y divide-on-accent/25 bg-accent text-on-accent">
          {rows.map((r) => (
            <div key={r.layer} className={`flex items-center gap-4 px-6 sm:px-7 ${r.height}`}>
              <BrandIcon path={r.icon.path} className="size-7 shrink-0 max-[22rem]:hidden" />
              <div className="min-w-0 flex-1"><p className="truncate text-lg font-bold leading-snug">{r.layer}</p>{r.detail && <p className="truncate text-[0.95rem] leading-snug">{r.text}</p>}</div>
              <p className={`shrink-0 text-[0.8rem] ${r.detail ? "font-mono max-sm:hidden lg:max-xl:hidden" : "!text-[0.95rem]"}`}>{r.detail || r.text}</p>
            </div>
          ))}
        </div>
        <span aria-hidden="true" className="xray-ring" />
      </div>
      <figcaption className="mt-3 text-[0.95rem] text-muted">My AI Code Review Assistant, simplified, with sample data. <a href="#proof" className="link">See the code</a></figcaption>
    </figure>
  );
}
