import assert from "node:assert/strict";
import { test } from "node:test";
import { complete, COOLDOWN_MS, type Behaviour, type Circuit } from "./gateway.ts";

const run = (behaviours: Behaviour[], circuits: Record<string, Circuit> = {}, now = 0) =>
  complete(["Gemini", "OpenRouter", "Groq"].map((name, i) => ({ id: name, name, behaviour: behaviours[i] })), circuits, now);
const path = (r: ReturnType<typeof run>) => r.attempts.map((a) => `${a.provider} ${a.outcome}`);

test("the first working provider answers", () => {
  assert.deepEqual(path(run(["working", "working", "working"])), ["Gemini answered"]);
});
test("a busy provider gets a second attempt, then the next one takes over", () => {
  const result = run(["busy", "working", "working"]);
  assert.deepEqual(path(result), ["Gemini failed", "Gemini failed", "OpenRouter answered"]);
  assert.equal(result.attempts[0].waitMs, 500);
});
test("a wrong key is tried once, and a missing key not at all", () => {
  assert.deepEqual(path(run(["wrong-key", "no-key", "working"])), ["Gemini failed", "OpenRouter skipped", "Groq answered"]);
});
test("five failures in a row pause a provider for a minute", () => {
  let circuits: Record<string, Circuit> = {};
  for (let i = 0; i < 5; i++) circuits = run(["busy", "working", "working"], circuits).circuits;
  assert.deepEqual(path(run(["busy", "working", "working"], circuits, 1000)), ["Gemini skipped", "OpenRouter answered"]);
  assert.deepEqual(path(run(["working", "working", "working"], circuits, COOLDOWN_MS)), ["Gemini answered"]);
});
test("a success clears the failure count", () => {
  const { circuits } = run(["working", "working", "working"], { Gemini: { failures: 4, openUntil: 0 } });
  assert.equal(circuits.Gemini.failures, 0);
});
test("when everything fails, there is no answer", () => {
  assert.equal(run(["busy", "wrong-key", "no-key"]).answeredBy, null);
});
