import { Check, LoaderCircle, Play, RotateCcw } from "lucide-react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { flows } from "../data/flows";

const STEP_MS = 850;

/** A small story told by the page itself: one click, followed through every layer of a product. */
export function RequestDemo() {
  const [flowId, setFlowId] = useState(flows[0].id);
  const [fail, setFail] = useState(false);
  /** -1 is idle. Otherwise the number of ticks since the run started. */
  const [tick, setTick] = useState(-1);
  const still = useReducedMotion();

  const flow = flows.find((f) => f.id === flowId)!;
  const failAt = fail ? flow.steps.findIndex((s) => s.failText) : -1;
  const total = flow.steps.length + (failAt >= 0 ? 1 : 0);
  const running = tick >= 0 && tick < total;
  const done = tick >= total;

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setTick((t) => t + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [running, tick]);

  const run = () => setTick(still ? total : 0);
  const choose = (id: string) => { setFlowId(id); setTick(-1); };

  return (
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-[0_24px_60px_-30px_rgb(0_0_0/0.35)] sm:p-6">
      <div role="group" aria-label="Choose an action" className="grid grid-cols-3 gap-1 rounded-xl bg-bg p-1">
        {flows.map((f) => (
          <button key={f.id} type="button" onClick={() => choose(f.id)} aria-pressed={f.id === flowId} className={`rounded-lg px-1.5 py-2 text-sm font-semibold leading-tight transition-colors sm:text-[0.95rem] ${f.id === flowId ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink"}`}>
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <button type="button" onClick={run} disabled={running} className="btn btn-solid min-w-40 disabled:cursor-default disabled:opacity-70">
          {running ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : done ? <RotateCcw className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
          {running ? "Working" : done ? "Run it again" : flow.action}
        </button>
        <label className="flex cursor-pointer items-center gap-2.5 py-2 text-[0.95rem] font-medium">
          <input type="checkbox" role="switch" checked={fail} onChange={(e) => { setFail(e.target.checked); setTick(-1); }} className="peer sr-only" />
          <span aria-hidden="true" className="relative h-6 w-10 rounded-full bg-line transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-signal peer-checked:after:translate-x-4 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent" />
          Make something fail
        </label>
      </div>

      <ol className="mt-5">
        {flow.steps.map((step, i) => {
          const late = failAt >= 0 && i > failAt ? 1 : 0;
          const retrying = i === failAt && tick === i;
          const isDone = tick > i + late + (i === failAt ? 1 : 0) || done;
          const isActive = !isDone && tick >= i + late;
          const recovered = i === failAt && (isDone || (isActive && !retrying));
          const last = i === flow.steps.length - 1;
          return (
            <li key={step.layer} className="relative flex gap-4 pb-4 last:pb-0">
              {!last && (
                <span aria-hidden="true" className="absolute bottom-0 left-[0.9375rem] top-8 w-0.5 overflow-hidden bg-line">
                  <m.span className="block h-full origin-top bg-accent" initial={false} animate={{ scaleY: isDone ? 1 : 0 }} transition={{ duration: 0.3 }} />
                </span>
              )}
              <span className={`relative grid size-8 shrink-0 place-items-center rounded-full border-2 text-sm font-bold transition-colors duration-300 ${retrying ? "border-signal bg-signal-soft text-signal" : isDone ? "border-accent bg-accent text-on-accent" : isActive ? "border-accent bg-accent-soft text-accent" : "border-line text-muted"}`}>
                {retrying ? "!" : isDone ? <Check className="size-4" strokeWidth={3} aria-hidden="true" /> : i + 1}
              </span>
              <div className={`min-w-0 flex-1 rounded-lg px-3 py-1 transition-colors duration-300 ${retrying ? "bg-signal-soft" : isActive ? "bg-accent-soft" : ""}`}>
                <p className="flex items-baseline justify-between gap-3 font-semibold">{step.layer}<span className="text-sm font-medium text-muted">{step.tool}</span></p>
                <p className={`text-[0.95rem] leading-snug ${retrying ? "text-signal" : "text-muted"}`}>{retrying ? step.failText : step.text}{recovered && !retrying && <span className="font-semibold text-accent"> (recovered)</span>}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div aria-live="polite" className="mt-4 min-h-7 border-t border-line pt-3">
        <AnimatePresence mode="wait" initial={false}>
          <m.p key={`${done}-${flowId}`} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className={`text-[0.95rem] ${done ? "font-semibold text-accent" : "text-muted"}`}>
            {done ? flow.done : "A demo that runs in your browser."}
          </m.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
