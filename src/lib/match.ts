import { gaps, known, years, type Gap, type Known } from "../data/fit.ts";

export interface Mark { start: number; end: number; have: boolean }
export interface Match { have: Known[]; missing: Gap[]; marks: Mark[] }

const all = (find: RegExp, text: string) => [...text.matchAll(new RegExp(find, find.flags + "g"))].map((m) => ({ start: m.index, end: m.index + m[0].length }));

/** "3-5 years" asks for 3. When a job lists several numbers, the highest one counts. */
function yearsAsked(text: string) {
  const found = [...text.matchAll(/\b(\d{1,2})(?:\s*(?:-|–|to)\s*\d{1,2})?\s*\+?\s*(?:years?|yrs?)\b/gi)].filter((m) => Number(m[1]) > 0 && Number(m[1]) <= 20);
  if (!found.length) return null;
  const top = found.reduce((a, b) => (Number(b[1]) > Number(a[1]) ? b : a));
  return { count: Number(top[1]), start: top.index, end: top.index + top[0].trimEnd().length };
}

/** Finds known skills and gaps in a job description, in the order they appear. Runs entirely in the browser. */
export function matchJob(text: string): Match {
  const have: { item: Known; at: number }[] = [];
  const missing: { item: Gap; at: number }[] = [];
  const marks: Mark[] = [];

  for (const item of known) {
    const spans = all(item.find, text);
    if (!spans.length) continue;
    have.push({ item, at: spans[0].start });
    marks.push(...spans.map((s) => ({ ...s, have: true })));
  }
  for (const item of gaps) {
    const spans = all(item.find, text);
    if (!spans.length) continue;
    missing.push({ item, at: spans[0].start });
    marks.push(...spans.map((s) => ({ ...s, have: false })));
  }

  const asked = yearsAsked(text);
  if (asked) {
    const name = `${asked.count}+ years of experience`;
    const enough = asked.count <= years;
    if (enough) have.push({ item: { name, find: /$^/, source: "resume", proof: `${years} years, including my internship.` }, at: asked.start });
    else missing.push({ item: { name, find: /$^/, closest: `${years} years, including my internship` }, at: asked.start });
    marks.push({ start: asked.start, end: asked.end, have: enough });
  }

  // Where two finds overlap, keep the one that starts first, then the longer one.
  marks.sort((a, b) => a.start - b.start || b.end - a.end);
  const clean: Mark[] = [];
  for (const mark of marks) if (!clean.length || mark.start >= clean[clean.length - 1].end) clean.push(mark);

  const inOrder = <T,>(list: { item: T; at: number }[]) => list.sort((a, b) => a.at - b.at).map((x) => x.item);
  return { have: inOrder(have), missing: inOrder(missing), marks: clean };
}
