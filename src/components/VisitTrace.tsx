import { useEffect, useState } from "react";

interface Bar { label: string; note: string; from: number; to: number }
interface Visit { bars: Bar[]; total: number; size: number; protocol: string }

const labels: [string, string][] = [
  ["Connect", "Look up the address, agree on encryption"],
  ["Answer", "GitHub Pages sends a page that was built in advance"],
  ["Code and styles", "Loaded alongside the page"],
  ["First paint", "The text is in the page itself, so it doesn't wait for React"],
  ["Interactive", "React takes over the page"],
];

/** Reads what the browser measured while loading this page. */
function measure(): Visit | null {
  const [page] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  const paint = performance.getEntriesByName("first-contentful-paint")[0]?.startTime;
  const ready = performance.getEntriesByName("page-ready")[0]?.startTime;
  if (!page || !paint || !ready || page.responseEnd <= 0) return null;
  const files = (performance.getEntriesByType("resource") as PerformanceResourceTiming[]).filter((r) => /\/assets\/index-[^/]+\.(js|css)$/.test(r.name));
  const spans: [number, number][] = [
    [page.fetchStart, page.requestStart],
    [page.requestStart, page.responseEnd],
    files.length ? [Math.min(...files.map((f) => f.startTime)), Math.max(...files.map((f) => f.responseEnd))] : [page.responseEnd, page.responseEnd],
    [page.responseEnd, paint],
    [Math.min(ready, files.length ? Math.max(...files.map((f) => f.responseEnd)) : page.responseEnd), ready],
  ];
  return {
    bars: labels.map(([label, note], i) => ({ label, note, from: spans[i][0], to: Math.max(spans[i][0], spans[i][1]) })),
    total: Math.max(...spans.map((s) => s[1])),
    size: page.transferSize + files.reduce((sum, f) => sum + f.transferSize, 0),
    protocol: page.nextHopProtocol,
  };
}

/** The visitor's own page load, drawn as the trace an engineer would read. */
export function VisitTrace() {
  const [visit, setVisit] = useState<Visit | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let tries = 0;
    const timer = setInterval(() => {
      const result = measure();
      if (result) setVisit(result);
      if (result || ++tries > 20) { clearInterval(timer); setFailed(!result); }
    }, 100);
    return () => clearInterval(timer);
  }, []);
  const percent = (value: number) => `${(value / (visit?.total ?? 1)) * 100}%`;

  return (
    <figure className="min-w-0 rounded-xl border border-line bg-surface">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-line px-5 py-3.5">
        <span className="font-bold">Your request for this page</span>
        <span className="text-[0.9375rem] tabular-nums text-accent">{visit ? `${Math.round(visit.total)} ms` : ""}</span>
      </figcaption>
      <ol className="px-5 py-2">
        {labels.map(([label, note], i) => {
          const bar = visit?.bars[i];
          return (
            <li key={label} className="border-b border-line py-3 last:border-b-0">
              <div className="flex items-baseline justify-between gap-4"><span className="font-semibold">{label}</span><span className="text-[0.9375rem] tabular-nums text-muted">{bar && (bar.to - bar.from < 1 ? "under 1 ms" : `${Math.round(bar.to - bar.from)} ms`)}</span></div>
              <div aria-hidden="true" className="relative my-2 h-1.5 rounded-full bg-sunken">{bar && <span className="absolute inset-y-0 min-w-1 rounded-full bg-accent" style={{ left: `min(${percent(bar.from)}, calc(100% - 4px))`, width: percent(bar.to - bar.from) }} />}</div>
              <p className="text-[0.9375rem] leading-snug text-muted">{note}</p>
            </li>
          );
        })}
      </ol>
      <p className="border-t border-line px-5 py-3 text-[0.9375rem] leading-snug text-muted">
        {visit ? `Measured by your browser just now. ${visit.size ? `${Math.round(visit.size / 1000)} KB for the page, its code and styles` : "Most of it came from your browser's cache"}${visit.protocol ? `, over ${visit.protocol.replace("h2", "HTTP/2").replace("h3", "HTTP/3").replace("http/1.1", "HTTP/1.1")}` : ""}.` : failed ? "Your browser doesn't share these measurements." : "Your browser measures this as the page loads."}
      </p>
    </figure>
  );
}
