import type { PGlite } from "@electric-sql/pglite";
import type { ApiRequest, ApiResponse, Emit, Row, Snapshot, SqlResult } from "../protocol.ts";
import { authorize } from "./auth.ts";
import { Database } from "./db.ts";
import { createContext, HttpError, matchRoute } from "./http.ts";
import { PaymentWorker } from "./payment.worker.ts";
import { paymentRoutes } from "./payments.controller.ts";
import { PaymentsService } from "./payments.service.ts";
import { PaymentProvider } from "./provider.ts";

export interface ServerOptions { schema: string; emit?: Emit; changed?: () => void; providerDelayMs?: number; backoffMs?: number }

const tables = ["customers", "payments", "jobs", "payment_events"];
const ROWS = 30;

/** Puts the parts together. The browser worker and the Node tests both start the lab here. */
export async function createServer(pg: PGlite, { schema, emit = () => {}, changed = () => {}, providerDelayMs = 350, backoffMs = 1000 }: ServerOptions) {
  // Steps without a trace belong to background refreshes and stay out of the log.
  const record: Emit = (span) => { if (span.trace) emit(span); };
  await pg.exec(schema);
  const database = new Database(pg, record);
  const routes = paymentRoutes(new PaymentsService(database, record), record);
  const provider = new PaymentProvider(providerDelayMs);
  const worker = new PaymentWorker(database, provider, record, changed, backoffMs);
  const unlisten = await pg.listen("jobs", () => worker.wake());

  async function handle(request: ApiRequest, trace: string): Promise<ApiResponse> {
    const started = performance.now();
    let response: ApiResponse;
    try {
      const url = new URL(request.path, "http://lab.local");
      const { route, params } = matchRoute(routes, request.method, url.pathname);
      const context = createContext(request, url, params, trace);
      const role = authorize(context, request.method);
      record({ trace, layer: "api", title: "Access checked", detail: `Signed in as ${role}`, ok: true });
      response = await route.handler(context);
    } catch (error) {
      response = toResponse(error, trace);
    }
    response.headers = { "content-type": "application/json", "x-trace-id": trace, ...response.headers };
    record({ trace, layer: "api", title: `Answered ${response.status}`, detail: `${request.method} ${request.path}`, ms: performance.now() - started, ok: response.status < 400 });
    if (request.method !== "GET" && response.status < 400) changed();
    // Go through text and back, as a network would. Nothing else can cross.
    return { ...response, body: JSON.parse(JSON.stringify(response.body)) };
  }

  function toResponse(error: unknown, trace: string): ApiResponse {
    if (error instanceof HttpError) {
      return { status: error.status, headers: error.headers, body: { error: { code: error.code, message: error.message, fields: error.fields }, traceId: trace } };
    }
    // The database's own rules are the last line of defence.
    const code = (error as { code?: string }).code;
    if (code === "23505") return { status: 409, headers: {}, body: { error: { code: "conflict", message: "That already exists." }, traceId: trace } };
    // The details go to the log. The caller gets an id to report, not our internals.
    record({ trace, layer: "api", title: "Unexpected error", detail: error instanceof Error ? error.message : String(error), ok: false });
    return { status: 500, headers: {}, body: { error: { code: "internal", message: "Something went wrong on our side." }, traceId: trace } };
  }

  return {
    handle,
    provider,
    stop: async () => { await unlisten(); await worker.stop(); },

    /** Runs whatever the visitor typed. It is their own private database. */
    async sql(text: string): Promise<SqlResult> {
      const started = performance.now();
      const results = await pg.exec(text);
      const last = results.at(-1);
      changed();
      return { columns: last?.fields.map((f) => f.name) ?? [], rows: (last?.rows ?? []).slice(0, 100) as Row[], affected: last?.affectedRows ?? 0, ms: performance.now() - started };
    },

    async snapshot(): Promise<Snapshot> {
      const data = [];
      for (const name of tables) {
        try {
          const { rows: [{ total }] } = await pg.query<{ total: number }>(`select count(*)::int as total from ${name}`);
          const { rows } = await pg.query<Row>(`select * from ${name} order by id desc limit ${ROWS}`);
          data.push({ name, total, rows });
        } catch { /* the visitor dropped this table in the SQL console */ }
      }
      return { tables: data, provider: { mode: provider.mode, charges: [...provider.charges].map(([key, c]) => ({ key, amountCents: c.amountCents })) } };
    },
  };
}
export type LabServer = Awaited<ReturnType<typeof createServer>>;
