import { ExternalLink, X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { Project } from "../data/projects";
import { GitHubIcon } from "./BrandIcons";
import { ProjectImage } from "./ProjectImage";

export function ProjectDialog({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!project || !dialog) return;
    dialog.showModal();
    dialog.scrollTop = 0;
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, [project]);

  return (
    <dialog ref={ref} className="sheet" aria-labelledby="project-dialog-title" onClose={onClose} onClick={(e) => e.target === ref.current && ref.current?.close()}>
      {project && (
        <div>
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-surface px-5 py-3 sm:px-8">
            <h2 id="project-dialog-title" className="text-xl font-bold tracking-tight sm:text-2xl">{project.title}</h2>
            <button type="button" onClick={() => ref.current?.close()} aria-label="Close project details" className="-mr-2 grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:text-ink"><X className="size-6" aria-hidden="true" /></button>
          </div>
          <div className="space-y-10 px-5 py-7 sm:px-8">
            <div className="grid gap-8 sm:grid-cols-2">
              <div><h3 className="font-bold">The problem</h3><p className="mt-2 text-muted">{project.problem}</p></div>
              <div><h3 className="font-bold">My part</h3><p className="mt-2 text-muted">{project.contribution}</p></div>
            </div>
            {project.shots.map((shot) => (
              <figure key={shot.file}><ProjectImage shot={shot} sizes="(min-width: 60rem) 56rem, 92vw" /><figcaption className="mt-2.5 text-[0.95rem] text-muted">{shot.caption}</figcaption></figure>
            ))}
            <div><h3 className="text-xl font-bold tracking-tight">What it does</h3><ul className="mt-3 list-disc space-y-1.5 pl-5 marker:text-accent">{project.features.map((f) => <li key={f}>{f}</li>)}</ul></div>
            <div><h3 className="text-xl font-bold tracking-tight">Decisions worth explaining</h3><dl className="mt-3 divide-y divide-line border-y border-line">{project.decisions.map((d) => <div key={d.title} className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[15rem_1fr]"><dt className="font-semibold">{d.title}</dt><dd className="text-muted">{d.text}</dd></div>)}</dl></div>
            <div><h3 className="font-bold">Built with</h3><p className="mt-1 text-muted">{project.tech.join(", ")}</p></div>
            <div className="flex flex-wrap gap-3">
              <a href={project.repo} target="_blank" rel="noreferrer" className="btn btn-solid"><GitHubIcon />See the code</a>
              {project.demo && <a href={project.demo} target="_blank" rel="noreferrer" className="btn btn-line"><ExternalLink className="size-4" aria-hidden="true" />Open the demo</a>}
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
