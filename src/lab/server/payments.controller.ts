import type { Emit } from "../protocol.ts";
import { HttpError, reply, type Context, type Route } from "./http.ts";
import type { PaymentsService } from "./payments.service.ts";
import { checkPayment, checkReference } from "./validation.ts";

const statuses = ["queued", "paid", "failed", "refunding", "refunded"];

/** Turns HTTP requests into calls to the service, and results back into responses. */
export function paymentRoutes(service: PaymentsService, emit: Emit): Route[] {
  const invalid = (context: Context, fields: Record<string, string>) => {
    emit({ trace: context.trace, layer: "api", title: "Input checked", detail: Object.values(fields).join(" "), ok: false });
    return new HttpError(422, "invalid_input", "Some fields need fixing.", { fields });
  };
  const id = (context: Context) => {
    if (!/^[1-9]\d{0,8}$/.test(context.params.id)) throw new HttpError(400, "invalid_id", "A payment id is a whole number.");
    return Number(context.params.id);
  };

  return [
    { method: "GET", path: "/api/customers", handler: async (c) => reply(200, await service.customers(c.trace)) },
    {
      method: "GET", path: "/api/payments",
      handler: async (c) => {
        const status = c.query.get("status");
        if (status && !statuses.includes(status)) throw invalid(c, { status: `Use one of: ${statuses.join(", ")}.` });
        return reply(200, await service.list(c.trace, status));
      },
    },
    { method: "GET", path: "/api/payments/:id", handler: async (c) => reply(200, await service.get(c.trace, id(c))) },
    {
      method: "POST", path: "/api/payments",
      handler: async (c) => {
        const key = c.header("idempotency-key");
        if (!key || key.length > 80) throw new HttpError(400, "missing_key", "Send an Idempotency-Key header, so a repeated request can be recognised.");
        const checked = checkPayment(c.json());
        if ("errors" in checked) throw invalid(c, checked.errors);
        emit({ trace: c.trace, layer: "api", title: "Input checked", ok: true });
        const { payment, repeated } = await service.create(c.trace, checked.value, key);
        // 202: saved, and the charge will happen in the background.
        return repeated
          ? reply(200, payment, { "idempotency-replayed": "true" })
          : reply(202, payment, { location: `/api/payments/${payment.id}` });
      },
    },
    {
      method: "PATCH", path: "/api/payments/:id",
      handler: async (c) => {
        const version = Number(c.header("if-match")?.replaceAll('"', ""));
        if (!Number.isInteger(version) || version < 1) throw new HttpError(428, "missing_version", "Send the version you are changing in an If-Match header.");
        const reference = (c.json() as { reference?: unknown } | null)?.reference;
        const error = checkReference(reference);
        if (error) throw invalid(c, { reference: error });
        const payment = await service.rename(c.trace, id(c), (reference as string).trim(), version);
        return reply(200, payment, { etag: `"${payment.version}"` });
      },
    },
    { method: "POST", path: "/api/payments/:id/refund", handler: async (c) => reply(202, await service.refund(c.trace, id(c))) },
    { method: "POST", path: "/api/payments/:id/retry", handler: async (c) => reply(202, await service.retry(c.trace, id(c))) },
    { method: "DELETE", path: "/api/payments/:id", handler: async (c) => { await service.remove(c.trace, id(c)); return reply(204); } },
  ];
}
