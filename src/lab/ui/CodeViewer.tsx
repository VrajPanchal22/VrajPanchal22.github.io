import { Code } from "../../components/Code";
import { GitHubIcon } from "../../components/BrandIcons";
import { files } from "../files";
import { setView, useView } from "../view";

export function CodeViewer() {
  const { file: selected } = useView();
  const file = files.find((f) => f.id === selected) ?? files[0];
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="space-y-2 border-b border-line px-4 py-3">
        <div className="flex gap-2">
          <select aria-label="File" className="field min-w-0 flex-1" value={file.id} onChange={(e) => setView({ file: e.target.value })}>{files.map((f) => <option key={f.id} value={f.id}>{f.label} ({f.path})</option>)}</select>
          <a href={file.url} target="_blank" rel="noreferrer" className="chip !min-h-10" aria-label={`Open ${file.path} on GitHub`}><GitHubIcon /><span className="max-sm:hidden">GitHub</span></a>
        </div>
        <p className="text-[0.9375rem] leading-snug text-muted">{file.about}</p>
      </div>
      <Code key={file.id} code={file.code} language={file.language} firstLine={1} label={file.label} className="min-h-0 flex-1 bg-sunken max-lg:max-h-[34rem]" />
    </div>
  );
}
