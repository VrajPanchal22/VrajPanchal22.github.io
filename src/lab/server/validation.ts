/**
 * Input rules for a payment. The form and the API both run this file:
 * the form to answer quickly, the API because it can't trust what it receives.
 */
export const MIN_CENTS = 100;
export const MAX_CENTS = 500_000;

export interface PaymentInput { customerId: number; amountCents: number; reference: string }
export type FieldErrors = Partial<Record<keyof PaymentInput, string>>;

export function checkReference(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.trim()) return "Add a reference.";
  const length = value.trim().length;
  if (length < 3 || length > 40) return "Use 3 to 40 characters.";
}

export function checkAmount(value: unknown): string | undefined {
  if (value === undefined || value === null || Number.isNaN(value)) return "Enter an amount.";
  if (typeof value !== "number" || !Number.isInteger(value)) return "Use a whole number of cents.";
  if (value < MIN_CENTS || value > MAX_CENTS) return "Use an amount from $1 to $5,000.";
}

export function checkPayment(input: unknown): { value: PaymentInput } | { errors: FieldErrors } {
  const data = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const errors: FieldErrors = {};
  if (!Number.isInteger(data.customerId) || (data.customerId as number) < 1) errors.customerId = "Choose a customer.";
  const amount = checkAmount(data.amountCents);
  if (amount) errors.amountCents = amount;
  const reference = checkReference(data.reference);
  if (reference) errors.reference = reference;
  if (Object.keys(errors).length) return { errors };
  return { value: { customerId: data.customerId as number, amountCents: data.amountCents as number, reference: (data.reference as string).trim() } };
}
