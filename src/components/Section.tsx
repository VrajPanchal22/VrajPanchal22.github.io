import type { ReactNode } from "react";

interface Props { id: string; title: string; intro?: ReactNode; children: ReactNode; className?: string }

export function Section({ id, title, intro, children, className = "" }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`py-16 sm:py-24 ${className}`}>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="rise mb-10 max-w-2xl sm:mb-14">
          <h2 id={`${id}-title`} className="heading">{title}</h2>
          {intro && <p className="mt-4 text-lg text-muted">{intro}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}
