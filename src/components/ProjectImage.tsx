import type { Shot } from "../data/projects";
import { asset } from "../lib/asset";

export function ProjectImage({ shot, sizes, className = "" }: { shot: Shot; sizes: string; className?: string }) {
  const src = (width: number) => asset(`projects/${shot.file}-${width}.webp`);
  return <img src={src(1280)} srcSet={`${src(720)} 720w, ${src(1280)} 1280w`} sizes={sizes} width={1280} height={800} alt={shot.alt} loading="lazy" decoding="async" className={`h-auto w-full rounded-lg border border-line ${className}`} />;
}
