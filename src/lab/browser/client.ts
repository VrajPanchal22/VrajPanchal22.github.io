import type { ApiError, ApiRequest, ApiResponse, Customer, FromServer, Payment, PaymentEvent, ProviderMode, Snapshot, Span, SqlResult, ToServer } from "../protocol.ts";
import type { PaymentInput } from "../server/validation.ts";

/** Omit that keeps each member of a union separate. */
type Without<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export interface Call { trace: string; request: ApiRequest; response?: ApiResponse; ms?: number }
export interface LabState {
  status: "off" | "starting" | "ready" | "failed";
  progress: number;
  version: string;
  bootMs: number;
  problem: string;
  payments: Payment[];
  customers: Customer[];
  data: Snapshot | null;
  /** Rows the last change touched, as "table:id". */
  changed: Set<string>;
  spans: Span[];
  /** Newest first. */
  calls: Call[];
}
export const initialState: LabState = { status: "off", progress: 0, version: "", bootMs: 0, problem: "", payments: [], customers: [], data: null, changed: new Set(), spans: [], calls: [] };

/** The only way a request leaves the page. Swap this for `fetch` to use a deployed API. */
export type Transport = (request: ApiRequest, quiet: boolean) => Promise<ApiResponse>;

export const operator = { Authorization: "Bearer demo-operator" };
const jsonBody = { ...operator, "Content-Type": "application/json" };

/** What the lab's screens talk to. It keeps their shared state and speaks to the API for them. */
export class LabClient {
  private state = initialState;
  private listeners = new Set<() => void>();
  private worker?: Worker;
  private waiting = new Map<number, { resolve: (value: never) => void; reject: (error: Error) => void }>();
  private nextId = 0;
  private nextTrace = 0;
  private nextSpan = -1;
  private newSpans: Span[] = [];
  private drawing?: ReturnType<typeof setTimeout>;
  private refreshing = false;
  private refreshAgain = false;

  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  getState = () => this.state;
  private set(change: Partial<LabState>) {
    this.state = { ...this.state, ...change };
    for (const listener of this.listeners) listener();
  }

  start = () => {
    if (this.worker) return;
    this.set({ status: "starting", progress: 0, problem: "" });
    try {
      this.worker = new Worker(new URL("./entry.worker.ts", import.meta.url), { type: "module" });
    } catch (error) {
      this.fail(error instanceof Error ? error.message : String(error));
      return;
    }
    this.worker.onmessage = ({ data }: MessageEvent<FromServer>) => this.receive(data);
    this.worker.onerror = (event) => this.fail(event.message || "The worker could not start.");
  };

  /** Ends the thread and starts a new one with a fresh database. Also gets out of an endless query. */
  reset = () => {
    this.shutDown("The lab was reset.");
    this.set({ ...initialState });
    this.start();
  };

  private fail(problem: string) {
    this.shutDown(problem);
    this.set({ status: "failed", problem });
  }
  private shutDown(reason: string) {
    this.worker?.terminate();
    this.worker = undefined;
    for (const { reject } of this.waiting.values()) reject(new Error(reason));
    this.waiting.clear();
    this.newSpans = [];
    this.refreshing = this.refreshAgain = false;
  }

  private receive(message: FromServer) {
    switch (message.kind) {
      case "progress": this.set({ progress: Math.min(1, message.loaded / message.total) }); break;
      case "ready": this.set({ version: message.version, bootMs: message.bootMs }); void this.refresh().then(() => this.set({ status: "ready" })); break;
      case "crashed": this.fail(message.message); break;
      case "span": this.addSpan(message.span); break;
      case "changed": void this.refresh(); break;
      case "reply": {
        const caller = this.waiting.get(message.id);
        this.waiting.delete(message.id);
        if (message.error !== undefined) caller?.reject(new Error(message.error));
        else caller?.resolve(message.value as never);
      }
    }
  }
  /** Steps arrive in bursts. Drawing them together keeps the page from slowing down the times it shows. */
  private addSpan(span: Span) {
    this.newSpans.push(span);
    this.drawing ??= setTimeout(() => {
      this.drawing = undefined;
      this.set({ spans: [...this.state.spans, ...this.newSpans.splice(0)].slice(-500) });
    }, 30);
  }

  private ask<T>(message: Without<ToServer, "id">): Promise<T> {
    if (!this.worker) return Promise.reject(new Error("The lab isn't running."));
    const id = ++this.nextId;
    return new Promise<T>((resolve, reject) => {
      this.waiting.set(id, { resolve: resolve as (value: never) => void, reject });
      this.worker!.postMessage({ ...message, id });
    });
  }
  private transport: Transport = (request, quiet) => this.ask({ kind: "request", request, quiet });

  /** Sends one request, times the round trip and keeps it in the history. */
  send = async <T = unknown>(request: ApiRequest): Promise<ApiResponse & { body: T & ApiError; ms: number }> => {
    const trace = `req-${++this.nextTrace}`;
    const tracedRequest = { ...request, headers: { ...request.headers, "X-Trace-Id": trace } };
    this.set({ calls: [{ trace, request }, ...this.state.calls.slice(0, 19)] });
    const started = performance.now();
    const response = await this.transport(tracedRequest, false);
    const ms = performance.now() - started;
    this.addSpan({ id: this.nextSpan--, trace, layer: "browser", title: `Received ${response.status}`, detail: "Round trip, from sending to reading the answer", ms, ok: response.status < 400 });
    this.set({ calls: this.state.calls.map((call) => (call.trace === trace ? { ...call, response, ms } : call)) });
    return { ...response, body: response.body as T & ApiError, ms };
  };

  createPayment = (input: Partial<PaymentInput>, key: string = crypto.randomUUID()) =>
    this.send<Payment>({ method: "POST", path: "/api/payments", headers: { ...jsonBody, "Idempotency-Key": key }, body: JSON.stringify(input) });
  renamePayment = (id: number, reference: string, version: number) =>
    this.send<Payment>({ method: "PATCH", path: `/api/payments/${id}`, headers: { ...jsonBody, "If-Match": `"${version}"` }, body: JSON.stringify({ reference }) });
  act = (id: number, action: "refund" | "retry") => this.send<Payment>({ method: "POST", path: `/api/payments/${id}/${action}`, headers: operator });
  remove = (id: number) => this.send({ method: "DELETE", path: `/api/payments/${id}`, headers: operator });
  history = async (id: number) => (await this.transport({ method: "GET", path: `/api/payments/${id}`, headers: operator }, true)).body as Payment & { events: PaymentEvent[] };

  sql = (text: string) => this.ask<SqlResult>({ kind: "sql", text });
  setProvider = (mode: ProviderMode) => this.ask<void>({ kind: "provider", mode });

  /** Reloads what's on screen after a change. These requests stay out of the trace. */
  private async refresh() {
    if (this.refreshing) { this.refreshAgain = true; return; }
    this.refreshing = true;
    try {
      do {
        this.refreshAgain = false;
        const [payments, customers, data] = await Promise.all([
          this.transport({ method: "GET", path: "/api/payments", headers: operator }, true),
          this.transport({ method: "GET", path: "/api/customers", headers: operator }, true),
          this.ask<Snapshot>({ kind: "snapshot" }),
        ]);
        const changed = this.state.data ? changedRows(this.state.data, data) : new Set<string>();
        this.set({ data, ...(changed.size && { changed }), ...(payments.status === 200 && { payments: payments.body as Payment[] }), ...(customers.status === 200 && { customers: customers.body as Customer[] }) });
      } while (this.refreshAgain);
    } catch { /* the lab was reset while this was loading */ } finally { this.refreshing = false; }
  }
}

function changedRows(before: Snapshot, after: Snapshot) {
  const changed = new Set<string>();
  for (const { name, rows } of after.tables) {
    const old = new Map(before.tables.find((t) => t.name === name)?.rows.map((row) => [row.id, JSON.stringify(row)]));
    for (const row of rows) if (old.get(row.id) !== JSON.stringify(row)) changed.add(`${name}:${row.id}`);
  }
  return changed;
}

export const lab = new LabClient();
