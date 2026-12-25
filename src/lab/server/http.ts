import type { ApiRequest, ApiResponse } from "../protocol.ts";

/** An error the caller is allowed to see. Anything else becomes a plain 500. */
export class HttpError extends Error {
  status: number;
  code: string;
  fields?: Record<string, string>;
  headers: Record<string, string>;
  constructor(status: number, code: string, message: string, extra: { fields?: Record<string, string>; headers?: Record<string, string> } = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = extra.fields;
    this.headers = extra.headers ?? {};
  }
}

export interface Context {
  trace: string;
  params: Record<string, string>;
  query: URLSearchParams;
  header(name: string): string | undefined;
  json(): unknown;
}
export type Handler = (context: Context) => Promise<ApiResponse>;
export interface Route { method: string; path: string; handler: Handler }

/** Finds the route for a request, and tells "no such page" apart from "wrong method". */
export function matchRoute(routes: Route[], method: string, pathname: string) {
  const parts = pathname.split("/");
  const samePath = routes.flatMap((route) => {
    const wanted = route.path.split("/");
    if (wanted.length !== parts.length) return [];
    const params: Record<string, string> = {};
    for (const [i, part] of wanted.entries()) {
      if (part.startsWith(":")) params[part.slice(1)] = parts[i];
      else if (part !== parts[i]) return [];
    }
    return [{ route, params }];
  });
  const match = samePath.find(({ route }) => route.method === method);
  if (match) return match;
  if (!samePath.length) throw new HttpError(404, "not_found", `Nothing lives at ${pathname}.`);
  const allowed = samePath.map(({ route }) => route.method).join(", ");
  throw new HttpError(405, "method_not_allowed", `This address accepts ${allowed}.`, { headers: { allow: allowed } });
}

export function createContext(request: ApiRequest, url: URL, params: Record<string, string>, trace: string): Context {
  const headers = new Map(Object.entries(request.headers).map(([name, value]) => [name.toLowerCase(), value]));
  return {
    trace,
    params,
    query: url.searchParams,
    header: (name) => headers.get(name.toLowerCase()),
    json: () => {
      try { return JSON.parse(request.body ?? ""); } catch { throw new HttpError(400, "invalid_json", "The request body is not valid JSON."); }
    },
  };
}

export const reply = (status: number, body: unknown = null, headers: Record<string, string> = {}): ApiResponse => ({ status, headers, body });
