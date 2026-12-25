import { HttpError, type Context } from "./http.ts";

/** Demo tokens. A real service would verify a signed token from its identity provider here. */
const roles: Record<string, "operator" | "viewer"> = { "demo-operator": "operator", "demo-viewer": "viewer" };

/** 401 means "I don't know who you are". 403 means "I do, and you can't do this". */
export function authorize(context: Context, method: string) {
  const token = context.header("authorization")?.match(/^Bearer (.+)$/)?.[1];
  const role = token && Object.hasOwn(roles, token) ? roles[token] : undefined;
  if (!role) throw new HttpError(401, "unauthorized", "Send a valid access token.", { headers: { "www-authenticate": "Bearer" } });
  if (method !== "GET" && role !== "operator") throw new HttpError(403, "forbidden", "A viewer can read payments, but not change them.");
  return role;
}
