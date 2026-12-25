import type { CSSProperties, ReactNode } from "react";

/** Order in which a piece changes from sketch to product. */
export const step = (i: number) => ({ "--i": i }) as CSSProperties;

export function AppHeader({ name, icon, children }: { name: string; icon: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex h-14 shrink-0 items-center gap-3 border-b border-[var(--app-line)] px-4">
      <span data-box style={step(0)} className="grid size-8 shrink-0 place-items-center rounded-lg bg-[var(--app)] text-white">{icon}</span>
      <p className="min-w-0 flex-1 truncate text-lg font-bold tracking-tight">{name}</p>
      {children}
    </div>
  );
}

export const mainButton = "rounded-lg bg-[var(--app)] font-semibold text-white transition-[filter] hover:brightness-90";
