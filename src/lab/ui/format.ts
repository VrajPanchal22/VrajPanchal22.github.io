export const money = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
export const duration = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : ms >= 10 ? `${Math.round(ms)} ms` : `${ms.toFixed(1)} ms`);
export const time = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
/** Database values as text, the way a database tool shows them. */
export const cell = (value: unknown) => (value === null || value === undefined ? "null" : value instanceof Date ? value.toISOString().slice(0, 19).replace("T", " ") : typeof value === "object" ? JSON.stringify(value) : String(value));
