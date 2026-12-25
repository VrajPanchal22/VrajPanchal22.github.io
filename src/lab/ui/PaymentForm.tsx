import { useRef, useState, type FormEvent } from "react";
import { lab } from "../browser/client";
import { useLab } from "../browser/useLab";
import { checkPayment, type FieldErrors, type PaymentInput } from "../server/validation";
import { openLab } from "../view";

const empty = { customerId: "1", amount: "", reference: "" };

/** "42.50" becomes 4250. Money is kept in whole cents, because decimals can't hold every amount exactly. */
const toCents = (text: string) => (/^\d+(\.\d{1,2})?$/.test(text.trim()) ? Math.round(Number(text) * 100) : NaN);

export function PaymentForm() {
  const { customers, status } = useLab();
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<{ text: string; ok: boolean; stopped?: boolean } | null>(null);
  const [saving, setSaving] = useState(false);
  /** Stays the same if sending fails, so trying again can't create a second payment. */
  const key = useRef("");

  const change = (field: keyof typeof empty, value: string) => {
    setValues({ ...values, [field]: value });
    setErrors({ ...errors, [field === "amount" ? "amountCents" : field]: undefined });
    key.current = "";
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    const checked = checkPayment({ customerId: Number(values.customerId), amountCents: toCents(values.amount), reference: values.reference });
    if ("errors" in checked) {
      setErrors(checked.errors);
      setMessage({ text: "Stopped by the form. Nothing was sent.", ok: false, stopped: true });
      return;
    }
    await send(checked.value);
  }

  async function send(payment: PaymentInput) {
    setSaving(true);
    setMessage(null);
    try {
      key.current ||= crypto.randomUUID();
      const { status: code, body } = await lab.createPayment(payment, key.current);
      if (body.error) {
        setErrors(body.error.fields ?? {});
        setMessage({ text: body.error.message, ok: false });
        return;
      }
      key.current = "";
      setErrors({});
      setValues({ ...empty, customerId: values.customerId });
      setMessage({ text: code === 202 ? `Payment ${body.id} saved. The worker is charging it.` : `Payment ${body.id} already existed.`, ok: true });
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "Couldn't reach the API.", ok: false });
    } finally {
      setSaving(false);
    }
  }

  const problem = (field: keyof FieldErrors) => errors[field] && <p id={`${field}-error`} className="mt-1 text-sm leading-tight text-danger">{errors[field]}</p>;
  const invalid = (field: keyof FieldErrors) => ({ "aria-invalid": Boolean(errors[field]), "aria-describedby": errors[field] ? `${field}-error` : undefined });

  return (
    <form onSubmit={submit} noValidate className="border-b border-line p-4">
      <div className="grid grid-cols-2 items-start gap-3 sm:grid-cols-[1.2fr_0.8fr_1.2fr]">
        <div className="max-sm:col-span-2">
          <label htmlFor="customerId" className="mb-1 block text-sm font-semibold">Customer</label>
          <select id="customerId" className="field" value={values.customerId} onChange={(e) => change("customerId", e.target.value)} {...invalid("customerId")}>
            {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {problem("customerId")}
        </div>
        <div>
          <label htmlFor="amount" className="mb-1 block text-sm font-semibold">Amount, USD</label>
          <input id="amount" className="field" inputMode="decimal" autoComplete="off" placeholder="42.50" value={values.amount} onChange={(e) => change("amount", e.target.value)} {...invalid("amountCents")} />
          {problem("amountCents")}
        </div>
        <div>
          <label htmlFor="reference" className="mb-1 block text-sm font-semibold">Reference</label>
          <input id="reference" className="field" autoComplete="off" placeholder="Invoice 1045" value={values.reference} onChange={(e) => change("reference", e.target.value)} {...invalid("reference")} />
          {problem("reference")}
        </div>
      </div>
      <div className="mt-3 flex min-h-9 flex-wrap items-center gap-x-4 gap-y-2">
        <button className="chip chip-solid" disabled={saving || status !== "ready"}>{saving ? "Saving" : "Take payment"}</button>
        <p role="status" className={`min-w-0 flex-1 text-sm leading-snug ${message?.ok ? "text-accent" : "text-danger"}`}>
          {message?.text}{message?.stopped && <> <button type="button" className="font-semibold text-accent underline underline-offset-2" onClick={() => openLab({ tab: "failures", scenario: "invalid" })}>Send bad data past the form</button></>}
        </p>
      </div>
    </form>
  );
}
