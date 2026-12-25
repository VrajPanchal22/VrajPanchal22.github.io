import { CalendarCheck, Hammer, MessageCircle, MousePointer2, Store, type LucideIcon } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useState, type ComponentType, type CSSProperties, type FormEvent } from "react";
import { useSaved } from "../lib/useSaved";
import { Booking } from "./builder/Booking";
import { Chat } from "./builder/Chat";
import { Shop } from "./builder/Shop";

type Kind = "shop" | "booking" | "chat";
const kinds: Record<Kind, { label: string; Icon: LucideIcon; App: ComponentType<{ name: string }>; color: string; soft: string }> = {
  shop: { label: "Shop", Icon: Store, App: Shop, color: "#b4430f", soft: "#fdeee4" },
  booking: { label: "Booking", Icon: CalendarCheck, App: Booking, color: "#0b6e5f", soft: "#e2f1ed" },
  chat: { label: "Chat", Icon: MessageCircle, App: Chat, color: "#4148b8", soft: "#ecedfb" },
};

const stages = [
  { label: "Sketch", ms: 1300, text: "First, a quick sketch of what people need to do." },
  { label: "Frontend", ms: 2300, text: "Then I turn the sketch into real screens, with tools like React and Next.js." },
  { label: "Backend", ms: 2100, text: "Next I add the rules and the data, with tools like NestJS and PostgreSQL." },
  { label: "Live", ms: 0, text: "It's yours, so try it. It runs in your browser and keeps your data, even after a reload." },
];
const LIVE = stages.length - 1;

/** Visitors name an app and watch it go from a sketch to something they can use. */
export function AppBuilder() {
  const [app, saveApp] = useSaved<{ name: string; kind: Kind; built: boolean }>("app", { name: "", kind: "shop", built: false });
  const [stage, setStage] = useState(0);
  const [running, setRunning] = useState(false);
  const still = useReducedMotion();
  const { App, color, soft } = kinds[app.kind] ?? kinds.shop;
  const name = app.name.trim() || "Your company";

  // Someone who comes back finds the app they built.
  useEffect(() => { if (app.built && !running) setStage(LIVE); }, [app.built]);

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      setStage(stage + 1);
      if (stage + 1 === LIVE) setRunning(false);
    }, stages[stage].ms);
    return () => clearTimeout(timer);
  }, [running, stage]);

  const build = (kind = app.kind) => {
    saveApp({ ...app, kind, built: true });
    setStage(still ? LIVE : 0);
    setRunning(!still);
  };
  const choose = (kind: Kind) => (app.built ? build(kind) : saveApp({ ...app, kind }));
  const submit = (e: FormEvent) => { e.preventDefault(); build(); };
  const started = running || stage > 0;

  return (
    <div className="min-w-0">
      <form onSubmit={submit}>
        <label htmlFor="app-name" className="text-lg font-semibold">Name an app and watch me build it</label>
        <div className="mt-3 flex gap-2.5">
          <input id="app-name" value={app.name} onChange={(e) => saveApp({ ...app, name: e.target.value })} maxLength={24} autoComplete="off" placeholder="Your company" className="h-12 min-w-0 flex-1 rounded-[0.625rem] border border-muted/50 bg-surface px-4 text-lg font-medium placeholder:text-muted" />
          <button className="btn btn-solid !min-h-12 shrink-0"><Hammer className="size-4 max-[22rem]:hidden" aria-hidden="true" />{started ? "Rebuild" : "Build it"}</button>
        </div>
      </form>
      <div role="group" aria-label="Kind of app" className="mt-2.5 grid grid-cols-3 gap-2.5">
        {(Object.keys(kinds) as Kind[]).map((id) => {
          const { label, Icon } = kinds[id];
          return <button key={id} type="button" aria-pressed={app.kind === id} onClick={() => choose(id)} className={`btn !min-h-11 !px-2 border text-[0.95rem] ${app.kind === id ? "border-accent bg-accent-soft text-accent" : "border-line bg-surface hover:border-accent"}`}><Icon className="size-4 max-[22rem]:hidden" aria-hidden="true" />{label}</button>;
        })}
      </div>

      <div className="relative mt-4">
        <div role="group" aria-label={`${name}, the app being built`} inert={stage < LIVE} data-stage={stage} style={{ "--app": color, "--app-soft": soft } as CSSProperties} className="built-app flex h-[21.5rem] flex-col overflow-hidden rounded-2xl shadow-[0_24px_60px_-26px_rgb(0_0_0/0.5)]">
          <App key={app.kind} name={name} />
        </div>
        {running && <span key={stage} aria-hidden="true" data-move={stage} className="builder-cursor"><MousePointer2 className="size-5 fill-ink stroke-bg" /><span className="ml-3 -mt-1 block rounded-md bg-ink px-2 py-0.5 text-sm font-bold text-bg">Vraj</span></span>}
      </div>

      <ol className="mt-3.5 grid grid-cols-4 gap-1.5">
        {stages.map((s, i) => (
          <li key={s.label} aria-current={started && i === stage ? "step" : undefined} className={`border-t-[3px] pt-1.5 text-[0.95rem] font-semibold transition-colors duration-500 ${started && i <= stage ? "border-accent text-accent" : "border-line text-muted"}`}>{s.label}</li>
        ))}
      </ol>
      <p role="status" className="mt-1.5 min-h-[3rem] text-[0.95rem] leading-normal text-muted">{started ? stages[stage].text : "It runs only in your browser. Nothing you type is sent anywhere."}</p>
    </div>
  );
}
