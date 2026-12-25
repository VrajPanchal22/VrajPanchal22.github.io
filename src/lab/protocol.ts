/** Types shared by the browser side and the server side of the lab. */
export type Layer = "browser" | "api" | "rules" | "database" | "queue" | "worker" | "provider";

/** One recorded step. Every step of a request, and of the work it starts, shares a trace id. */
export interface Span {
  id: number;
  trace: string;
  layer: Layer;
  title: string;
  detail?: string;
  sql?: string;
  params?: unknown[];
  /** Measured duration in milliseconds. Left out for instant decisions. */
  ms?: number;
  ok: boolean;
}
export type Emit = (span: Omit<Span, "id">) => void;

export interface ApiRequest {
  method: string;
  path: string;
  headers: Record<string, string>;
  /** Raw text, exactly as it would arrive over the network. */
  body?: string;
}
export interface ApiResponse {
  status: number;
  headers: Record<string, string>;
  body: unknown;
}

export type PaymentStatus = "queued" | "paid" | "failed" | "refunding" | "refunded";
export interface Payment {
  id: number;
  customerId: number;
  customer: string;
  amountCents: number;
  reference: string;
  status: PaymentStatus;
  version: number;
  createdAt: string;
}
export interface PaymentEvent { id: number; type: string; detail: string | null; createdAt: string }
export interface Customer { id: number; name: string; email: string }
export interface ApiError { error: { code: string; message: string; fields?: Record<string, string> }; traceId: string }

export type ProviderMode = "ok" | "down" | "lose-reply";
export type Row = Record<string, unknown>;
export interface TableData { name: string; total: number; rows: Row[] }
export interface Snapshot { tables: TableData[]; provider: { mode: ProviderMode; charges: { key: string; amountCents: number }[] } }
export interface SqlResult { columns: string[]; rows: Row[]; affected: number; ms: number }

/** Messages from the page to the worker thread. Each one gets a reply with the same id. */
export type ToServer =
  | { id: number; kind: "request"; request: ApiRequest; quiet: boolean }
  | { id: number; kind: "sql"; text: string }
  | { id: number; kind: "provider"; mode: ProviderMode }
  | { id: number; kind: "snapshot" };

/** Messages from the worker thread to the page. */
export type FromServer =
  | { kind: "progress"; loaded: number; total: number }
  | { kind: "ready"; version: string; bootMs: number }
  | { kind: "crashed"; message: string }
  | { kind: "reply"; id: number; value?: unknown; error?: string }
  | { kind: "span"; span: Span }
  | { kind: "changed" };
