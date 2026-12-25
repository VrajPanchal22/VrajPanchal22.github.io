/**
 * The provider fallback from my AI Code Review Assistant, rewritten in TypeScript for this page.
 * The original is ai-service-python/app/gateway/gateway.py. Here nothing is sent to any AI provider:
 * the visitor decides how each one behaves, and these rules decide what happens next.
 */
export type Behaviour = "working" | "busy" | "wrong-key" | "no-key";
export interface Provider { id: string; name: string; behaviour: Behaviour }
export interface Circuit { failures: number; openUntil: number }
export interface Attempt { provider: string; text: string; outcome: "answered" | "failed" | "skipped"; waitMs?: number }

export const ATTEMPTS = 2;
export const FAILURE_LIMIT = 5;
export const COOLDOWN_MS = 60_000;

export function complete(providers: Provider[], circuits: Record<string, Circuit>, now: number) {
  const attempts: Attempt[] = [];
  const next: Record<string, Circuit> = structuredClone(circuits);
  for (const { id, name, behaviour } of providers) {
    const circuit = (next[id] ??= { failures: 0, openUntil: 0 });
    if (behaviour === "no-key") { attempts.push({ provider: name, outcome: "skipped", text: "Not set up, so it isn't tried" }); continue; }
    if (now < circuit.openUntil) { attempts.push({ provider: name, outcome: "skipped", text: `Paused after ${FAILURE_LIMIT} failures in a row, for ${Math.ceil((circuit.openUntil - now) / 1000)} more seconds` }); continue; }
    if (behaviour === "working") {
      attempts.push({ provider: name, outcome: "answered", text: "Answered" });
      next[id] = { failures: 0, openUntil: 0 };
      return { attempts, circuits: next, answeredBy: name };
    }
    // A wrong key won't fix itself, so it is not tried again. A busy provider might recover.
    if (behaviour === "wrong-key") attempts.push({ provider: name, outcome: "failed", text: "401, wrong key. Trying again can't help, so it moves on" });
    else for (let i = 1; i <= ATTEMPTS; i++) attempts.push({ provider: name, outcome: "failed", text: `429, too many requests. Attempt ${i} of ${ATTEMPTS}`, ...(i < ATTEMPTS && { waitMs: 500 * i }) });
    circuit.failures += 1;
    if (circuit.failures >= FAILURE_LIMIT) next[id] = { failures: 0, openUntil: now + COOLDOWN_MS };
  }
  return { attempts, circuits: next, answeredBy: null };
}
