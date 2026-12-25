import { useMemo } from "react";
import { highlight, type Language } from "../lib/highlight";

interface Props { code: string; language: Language; firstLine?: number; className?: string; label?: string }

/** Highlighted code. Pass `firstLine` to number the lines. */
export function Code({ code, language, firstLine, className = "", label }: Props) {
  const tokens = useMemo(() => highlight(code, language), [code, language]);
  const lines = firstLine === undefined ? 0 : code.split("\n").length;
  return (
    <div tabIndex={0} role="region" aria-label={label ?? "Code"} className={`code overflow-auto ${className}`}>
      <div className="flex min-w-max">
        {lines > 0 && <pre aria-hidden="true" className="sticky left-0 select-none border-r border-line bg-inherit py-4 pl-4 pr-3 text-right text-muted">{Array.from({ length: lines }, (_, i) => firstLine! + i).join("\n")}</pre>}
        <pre className="px-4 py-4"><code>{tokens.map((token, i) => (token.kind ? <span key={i} className={`tok-${token.kind}`}>{token.text}</span> : token.text))}</code></pre>
      </div>
    </div>
  );
}
