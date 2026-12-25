import type { ProviderMode } from "../protocol.ts";

export class ProviderError extends Error {}

/**
 * Stands in for an outside payment company. This is the only simulated part of the lab.
 * Like the real ones, it accepts a key and never charges twice for the same key.
 */
export class PaymentProvider {
  mode: ProviderMode = "ok";
  readonly charges = new Map<string, { reference: string; amountCents: number; refunded: boolean }>();
  private delayMs: number;
  constructor(delayMs: number) { this.delayMs = delayMs; }

  async charge(key: string, amountCents: number) {
    await this.travel();
    let charge = this.charges.get(key);
    const known = Boolean(charge);
    if (!charge) {
      charge = { reference: `ch_${key.replace(/\W/g, "")}`, amountCents, refunded: false };
      this.charges.set(key, charge);
    }
    // The worst kind of failure: the money moved, but the answer never arrives.
    if (this.mode === "lose-reply") {
      this.mode = "ok";
      throw new ProviderError("Timed out waiting for a reply");
    }
    return { reference: charge.reference, known };
  }

  async refund(key: string) {
    await this.travel();
    const charge = this.charges.get(key);
    if (charge) charge.refunded = true;
    return { reference: null, known: Boolean(charge) };
  }

  private async travel() {
    await new Promise((resolve) => setTimeout(resolve, this.delayMs));
    if (this.mode === "down") throw new ProviderError("503 Service Unavailable");
  }
}
