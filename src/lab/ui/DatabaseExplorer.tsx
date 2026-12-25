import { useState } from "react";
import type { Row, SqlResult } from "../protocol";
import { lab } from "../browser/client";
import { useLab } from "../browser/useLab";
import { cell, duration } from "./format";

/** Column notes come from schema.sql. */
const links: Record<string, Record<string, string>> = {
  payments: { customer_id: "customers" },
  jobs: { payment_id: "payments" },
  payment_events: { payment_id: "payments" },
};
const about: Record<string, string> = {
  customers: "Who pays. One customer has many payments.",
  payments: "One row per payment. The key is unique, so a repeated request can't add a second row.",
  jobs: "Work waiting for the background worker, with attempts and the last error.",
  payment_events: "What happened to each payment, in order. Rows are only ever added.",
};

const examples: [string, string][] = [
  ["Totals by customer", `select c.name, count(*) as payments,\n       sum(p.amount_cents) / 100.0 as dollars\nfrom customers c\njoin payments p on p.customer_id = c.id\nwhere p.status = 'paid'\ngroup by c.name\norder by dollars desc;`],
  ["Full history of one payment", `select e.created_at, e.type, e.detail\nfrom payment_events e\nwhere e.payment_id = 3\norder by e.id;`],
  ["Running total per customer", `select c.name, p.reference, p.amount_cents,\n       sum(p.amount_cents) over (\n         partition by c.id order by p.created_at\n       ) as running_total\nfrom payments p\njoin customers c on c.id = p.customer_id;`],
  ["Break a rule", `-- The database refuses this, whatever the code above it does.\ninsert into payments (customer_id, amount_cents, reference, idempotency_key)\nvalues (1, -500, 'Bad amount', 'x');`],
  ["How a query is run", `explain (analyze, costs off)\nselect * from payments\nwhere customer_id = 1\n  and created_at > now() - interval '7 days';`],
];

export function DatabaseExplorer() {
  const { data, status, changed } = useLab();
  const [table, setTable] = useState("payments");
  const [only, setOnly] = useState<number | null>(null);
  const [mode, setMode] = useState<"tables" | "sql">("tables");
  const current = data?.tables.find((t) => t.name === table);
  const rows = current?.rows.filter((r) => only === null || r.id === only) ?? [];

  const button = (name: string) => {
    const info = data?.tables.find((t) => t.name === name);
    return (
      <button type="button" aria-pressed={table === name} onClick={() => { setTable(name); setOnly(null); }} className={`flex w-full items-baseline justify-between gap-2 rounded-md border px-2.5 py-1.5 text-left font-mono text-[0.8125rem] ${table === name ? "border-accent bg-accent-soft" : "border-line bg-bg hover:border-accent"}`}>
        <span className="truncate font-semibold">{name}</span><span className="tabular-nums text-muted">{info?.total ?? "gone"}</span>
      </button>
    );
  };
  const line = <span aria-hidden="true" className="flex w-9 shrink-0 items-center self-center text-muted max-sm:hidden"><span className="h-px flex-1 bg-muted/60" /><span className="font-mono text-sm leading-none">&lt;</span></span>;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div role="group" aria-label="View" className="flex gap-2 border-b border-line px-4 py-2.5">
        <button type="button" className={`chip ${mode === "tables" ? "!border-accent text-accent" : ""}`} aria-pressed={mode === "tables"} onClick={() => setMode("tables")}>Tables</button>
        <button type="button" className={`chip ${mode === "sql" ? "!border-accent text-accent" : ""}`} aria-pressed={mode === "sql"} onClick={() => setMode("sql")}>Write SQL</button>
      </div>
      {mode === "sql" ? <SqlConsole ready={status === "ready"} /> : (
        <>
          <div className="border-b border-line p-4">
            <div className="max-sm:space-y-2 sm:flex">
              <div className="min-w-0 flex-1 self-center">{button("customers")}</div>{line}
              <div className="min-w-0 flex-1 self-center">{button("payments")}</div>{line}
              <div className="min-w-0 flex-[1.25] space-y-2">{button("jobs")}{button("payment_events")}</div>
            </div>
            <p className="mt-3 text-[0.9375rem] leading-snug text-muted">{about[table]}{only !== null && <> Showing row {only}. <button type="button" className="link" onClick={() => setOnly(null)}>Show all</button></>}</p>
          </div>
          <div className="min-h-0 flex-1 overflow-auto max-lg:max-h-[28rem]">
            {rows.length ? <Rows rows={rows} table={table} changed={changed} onFollow={(name, id) => { setTable(name); setOnly(id); }} /> : <p className="p-4 text-muted">{!data ? "The database hasn't started yet." : current ? "No rows." : "This table is gone. Reset the lab to bring it back."}</p>}
          </div>
        </>
      )}
    </div>
  );
}

function Rows({ rows, table = "", changed, onFollow }: { rows: Row[]; table?: string; changed?: Set<string>; onFollow?: (table: string, id: number) => void }) {
  const columns = Object.keys(rows[0]);
  return (
    <table className="code w-max min-w-full text-left">
      <thead className="sticky top-0 bg-surface shadow-[0_1px_0_var(--line)]"><tr>{columns.map((c) => <th key={c} scope="col" className="whitespace-nowrap px-3 py-2 font-semibold first:pl-4">{c}{links[table]?.[c] && <span className="font-normal text-muted"> → {links[table][c]}</span>}</th>)}</tr></thead>
      <tbody>
        {rows.map((row, i) => (
          // A new key for new content replays the highlight, so changed rows stand out.
          <tr key={table ? `${row.id}:${JSON.stringify(row)}` : i} className={`border-t border-line ${changed?.has(`${table}:${row.id}`) ? "changed" : ""}`}>
            {columns.map((c) => {
              const target = links[table]?.[c];
              const value = cell(row[c]);
              return <td key={c} title={value.length > 36 ? value : undefined} className={`max-w-72 truncate whitespace-nowrap px-3 py-1.5 first:pl-4 ${row[c] === null ? "text-muted" : ""}`}>{target && onFollow ? <button type="button" className="text-accent underline underline-offset-2" aria-label={`Go to row ${value} in ${target}`} onClick={() => onFollow(target, Number(row[c]))}>{value}</button> : value}</td>;
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function SqlConsole({ ready }: { ready: boolean }) {
  const [text, setText] = useState(examples[0][1]);
  const [result, setResult] = useState<SqlResult | null>(null);
  const [problem, setProblem] = useState("");
  const [running, setRunning] = useState(false);
  const run = async () => {
    setRunning(true); setProblem(""); setResult(null);
    try { setResult(await lab.sql(text)); } catch (error) { setProblem(error instanceof Error ? error.message : String(error)); }
    setRunning(false);
  };
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="space-y-2.5 border-b border-line p-4">
        <select aria-label="Load a query" className="field" value="" onChange={(e) => { setText(examples[Number(e.target.value)][1]); setResult(null); setProblem(""); }}>
          <option value="" disabled>Load an example query</option>
          {examples.map(([label], i) => <option key={label} value={i}>{label}</option>)}
        </select>
        <textarea aria-label="SQL" className="field code block resize-y" rows={7} spellCheck={false} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (ready && !running) void run(); } }} />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <button type="button" className="chip chip-solid" disabled={!ready || running} onClick={() => void run()}>{running ? "Running" : "Run query"}</button>
          <p className="min-w-0 flex-1 text-sm leading-snug text-muted">This database is yours. Change or break anything, then reset the lab.</p>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-auto max-lg:max-h-96" role="status">
        {problem && <p className="p-4 font-mono text-[0.8125rem] text-danger">ERROR: {problem}</p>}
        {result && <p className="px-4 py-2 text-sm text-muted">{result.columns.length ? `${result.rows.length} rows` : `Done, ${result.affected} rows changed`} in {duration(result.ms)}</p>}
        {result && result.rows.length > 0 && <Rows rows={result.rows} />}
      </div>
    </div>
  );
}
