import type { Shot } from "../data/projects";
import { asset } from "../lib/asset";

/** A screenshot. `crop` trims its empty margins, so the text is easier to read. Phones always get the trimmed one. */
export function ProjectImage({ shot, sizes, crop = false }: { shot: Shot; sizes: string; crop?: boolean }) {
  const src = (width: number) => asset(`projects/${shot.file}-${width}.webp`);
  return (
    <div className={crop ? "shot" : "shot-phone border border-line"}>
      <img src={src(1280)} srcSet={`${src(720)} 720w, ${src(1280)} 1280w`} sizes={sizes} width={1280} height={800} alt={shot.alt} loading="lazy" decoding="async" className="h-auto w-full" />
    </div>
  );
}
