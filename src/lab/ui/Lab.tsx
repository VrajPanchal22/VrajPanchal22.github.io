import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useMedia } from "../../lib/hooks";
import type { Layer, ProviderMode } from "../protocol";
import { lab } from "../browser/client";
import postgres from "../browser/postgres.json";
import { useLab } from "../browser/useLab";
import { setView, useView, type Tab } from "../view";
import { ApiExplorer } from "./ApiExplorer";
import { CodeViewer } from "./CodeViewer";
import { DatabaseExplorer } from "./DatabaseExplorer";
import { duration } from "./format";
import { PaymentsApp } from "./PaymentsApp";
import { Pipeline } from "./Pipeline";
import { Reliability } from "./Reliability";
import { TracePanel } from "./TracePanel";

const labels: Record<Tab, string> = { app: "App", trace: "Trace", api: "API", database: "Database", failures: "Failures", code: "Code" };
const megabytes = (part = 1) => ((postgres.bytes * part) / 1e6).toFixed(1);

/** Data saver and small screens ask first. Everyone else gets the lab when they reach it. */
const mayStartItself = (wide: boolean) => wide && !(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;

export default function Lab() {
  const state = useLab();
  const view = useView();
  const wide = useMedia("(min-width: 64rem)");
  const frame = useRef<HTMLDivElement>(null);
  const tabList = useRef<HTMLDivElement>(null);
  const [layer, setLayer] = useState<Layer | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);

  useEffect(() => {
    if (!mayStartItself(wide)) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { observer.disconnect(); lab.start(); } }, { rootMargin: "200px" });
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, [wide]);

  // The app has its own place on wide screens. On small ones it is the first tab.
  const available = (Object.keys(labels) as Tab[]).filter((t) => !wide || t !== "app");
  const tab = wide && view.tab === "app" ? "trace" : view.tab;
  const trace = state.calls.some((c) => c.trace === pinned) ? pinned! : (state.calls[0]?.trace ?? "");
  const spans = state.spans.filter((s) => s.trace === trace);
  const inspect = (which: string | null) => { setPinned(which); setLayer(null); setView({ tab: "trace" }); };

  const onKey = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = available[(available.indexOf(tab) + step + available.length) % available.length];
    setView({ tab: next });
    tabList.current?.querySelector<HTMLElement>(`#lab-tab-${next}`)?.focus();
  };
  const panel = (id: Tab, content: React.ReactNode) => (
    <div key={id} role="tabpanel" id={`lab-panel-${id}`} aria-labelledby={`lab-tab-${id}`} hidden={tab !== id} className="min-h-0 flex-1">{content}</div>
  );

  return (
    <div ref={frame} className="overflow-hidden rounded-xl border border-line bg-surface shadow-[0_30px_80px_-50px_rgb(0_0_0/0.7)]">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line px-4 py-2.5">
        <p className="font-bold">Payments desk</p>
        <p role="status" className="min-w-0 flex-1 text-sm leading-snug text-muted">
          {state.status === "ready" ? `PostgreSQL ${state.version} and the API are running in this browser tab. Started in ${duration(state.bootMs)}.`
            : state.status === "starting" ? (state.progress < 1 ? `Downloading PostgreSQL, ${megabytes(state.progress)} of ${megabytes()} MB` : "Starting PostgreSQL")
              : state.status === "failed" ? "The lab could not start." : "Not started yet."}
        </p>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm text-muted"><span className="max-sm:sr-only">Payment provider</span>
            <select className="field !min-h-9 !w-auto !py-1" value={state.data?.provider.mode ?? "ok"} disabled={state.status !== "ready"} onChange={(e) => void lab.setProvider(e.target.value as ProviderMode)}>
              <option value="ok">Working</option><option value="down">Down</option><option value="lose-reply">Loses the next reply</option>
            </select>
          </label>
          <button type="button" className="chip" disabled={state.status === "off"} onClick={() => { setPinned(null); setLayer(null); lab.reset(); }}><RotateCcw className="size-3.5" aria-hidden="true" />Reset</button>
        </div>
      </div>
      <Pipeline spans={spans} selected={tab === "trace" ? layer : null} onSelect={(id) => { setLayer(layer === id && tab === "trace" ? null : id); setView({ tab: "trace" }); }} />
      <div className="grid lg:h-[39rem] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {wide && <div className="min-h-0 border-r border-line"><AppPanel /></div>}
        <div className="flex min-h-0 min-w-0 flex-col max-lg:min-h-[34rem]">
          <div ref={tabList} role="tablist" aria-label="Lab panels" onKeyDown={onKey} className="flex overflow-x-auto border-b border-line px-2 [scrollbar-width:none]">
            {available.map((id) => <button key={id} type="button" role="tab" id={`lab-tab-${id}`} aria-controls={`lab-panel-${id}`} aria-selected={tab === id} tabIndex={tab === id ? 0 : -1} onClick={() => setView({ tab: id })} className={`-mb-px min-h-11 shrink-0 border-b-2 px-2.5 text-[0.9375rem] font-semibold focus-visible:-outline-offset-2 sm:px-3.5 ${tab === id ? "border-accent text-accent" : "border-transparent text-muted hover:text-ink"}`}>{labels[id]}</button>)}
          </div>
          {!wide && panel("app", <AppPanel />)}
          {panel("trace", <TracePanel calls={state.calls} trace={trace} onTrace={setPinned} spans={spans} layer={layer} onLayer={setLayer} />)}
          {panel("api", <ApiExplorer onInspect={inspect} />)}
          {panel("database", <DatabaseExplorer />)}
          {panel("failures", <Reliability onInspect={() => inspect(null)} />)}
          {panel("code", <CodeViewer />)}
        </div>
      </div>
    </div>
  );
}

function AppPanel() {
  const { status, progress, problem } = useLab();
  if (status === "ready") return <PaymentsApp />;
  return (
    <div className="grid h-full place-content-center gap-4 p-6 text-center max-lg:min-h-80">
      {status === "starting" ? (
        <>
          <p className="font-semibold">{progress < 1 ? "Downloading a real database" : "Starting it up"}</p>
          <progress max={1} value={progress} aria-label="Download" className="h-1.5 w-56 accent-accent" />
        </>
      ) : (
        <>
          <p className="max-w-xs text-muted">{status === "failed" ? `It stopped with this error: ${problem}` : `The lab runs a real PostgreSQL database in your browser. That is a ${megabytes()}\u00a0MB download.`}</p>
          <button type="button" className="btn btn-solid justify-self-center" onClick={status === "failed" ? lab.reset : lab.start}>{status === "failed" ? "Try again" : "Start the lab"}</button>
        </>
      )}
    </div>
  );
}
