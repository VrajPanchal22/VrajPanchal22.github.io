import type { Layer, Span } from "../protocol";

export const layers: { id: Layer; name: string; part: string; does: string; file: string }[] = [
  { id: "browser", name: "Browser", part: "React form", does: "Checks the form, sends the request and shows the answer or the error.", file: "form" },
  { id: "api", name: "API", part: "REST routes", does: "Checks access and input, picks the right rule to run and chooses the status code.", file: "controller" },
  { id: "rules", name: "Rules", part: "Service", does: "Decides what is allowed: no duplicates, no payments over the daily limit, no refunds before a charge.", file: "service" },
  { id: "database", name: "Database", part: "PostgreSQL", does: "Saves the payment and its job together. If any step fails, nothing is kept.", file: "schema" },
  { id: "queue", name: "Queue", part: "Jobs table", does: "Holds work until the worker takes it. The time shown is how long the job waited.", file: "repository" },
  { id: "worker", name: "Worker", part: "Retries", does: "Charges saved payments in the background, and decides when to retry and when to stop.", file: "worker" },
  { id: "provider", name: "Provider", part: "Simulated", does: "Stands in for a payment company. Its delay and failures are simulated.", file: "provider" },
];
export const IN_REQUEST = 4;

/** What one layer did in a trace. */
export function summarize(spans: Span[], layer: Layer) {
  // Database work after the answer belongs to the worker, not to the wait.
  const answered = spans.findIndex((s) => s.layer === "api" && s.title.startsWith("Answered"));
  const counted = layer === "database" && answered > 0 ? spans.slice(0, answered) : spans;
  const own = counted.filter((s) => s.layer === layer);
  if (!own.length) return null;
  const last = own.at(-1)!;
  const failed = own.some((s) => !s.ok);
  // The API's last step covers the whole request. Elsewhere the steps add up.
  const timed = layer === "api" ? [last] : own;
  const ms = timed.reduce((sum, s) => sum + (s.ms ?? 0), 0);
  return { state: !last.ok ? "failed" : failed ? "recovered" : "ok", ms, steps: own.length } as const;
}
