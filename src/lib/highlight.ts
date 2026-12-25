export interface Token { text: string; kind?: "comment" | "string" | "keyword" | "number" }

const words: Record<string, string> = {
  ts: "abstract as async await break case catch class const continue default do else export extends finally for from function if implements import in instanceof interface let new null of private public readonly return static switch this throw try type typeof undefined void while true false",
  sql: "add after alter and as begin between by cascade case check coalesce commit constraint count create date_trunc default delete desc drop each else end execute exists extract for foreign from function generated group having identity if in index insert interval into is join key language left length like limit locked not null numeric on or order over partial perform primary references replace return returning returns row select set skip sum table text then trigger union unique update values when where with always int timestamptz float8 all explain analyze",
  py: "and as assert break class continue def del elif else except False finally for from if import in is lambda None not or pass raise return self True try while with yield",
  yaml: "true false null",
  json: "true false null",
};
const comments: Record<string, string> = { ts: "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/", sql: "--[^\\n]*", py: "#[^\\n]*|\"\"\"[\\s\\S]*?\"\"\"", yaml: "#[^\\n]*", json: "(?!)" };

export type Language = "ts" | "sql" | "py" | "yaml" | "json";

/** Splits code into coloured pieces. Small on purpose: enough to read code, not to compile it. */
export function highlight(code: string, language: Language): Token[] {
  const pattern = new RegExp(`(${comments[language]})|("(?:[^"\\\\\\n]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*'|\`(?:[^\`\\\\]|\\\\.)*\`)|\\b(\\d[\\d_.]*)\\b|(\\b(?:${words[language].split(" ").join("|")})\\b)`, language === "sql" ? "gi" : "g");
  const tokens: Token[] = [];
  let at = 0;
  for (const match of code.matchAll(pattern)) {
    if (match.index > at) tokens.push({ text: code.slice(at, match.index) });
    tokens.push({ text: match[0], kind: match[1] ? "comment" : match[2] ? "string" : match[3] ? "number" : "keyword" });
    at = match.index + match[0].length;
  }
  if (at < code.length) tokens.push({ text: code.slice(at) });
  return tokens;
}
