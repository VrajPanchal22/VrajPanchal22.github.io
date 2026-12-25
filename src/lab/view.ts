import { useSyncExternalStore } from "react";

/** Which part of the lab is open. Other sections of the page use this to link into it. */
export const tabs = ["app", "trace", "api", "database", "failures", "code"] as const;
export type Tab = (typeof tabs)[number];
export interface View { tab: Tab; file: string; scenario: string }

let view: View = { tab: "app", file: "schema", scenario: "duplicate" };
const first = view;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

export const setView = (change: Partial<View>) => { view = { ...view, ...change }; for (const listener of listeners) listener(); };
export const useView = () => useSyncExternalStore(subscribe, () => view, () => first);

export function openLab(change: Partial<View>) {
  setView(change);
  document.getElementById("lab-window")?.scrollIntoView({ block: "start" });
}
