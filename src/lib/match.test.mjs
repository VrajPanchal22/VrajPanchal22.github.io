import assert from "node:assert/strict";
import { test } from "node:test";
import { samples } from "../data/fit.ts";
import { matchJob } from "./match.ts";

const names = (text) => { const m = matchJob(text); return { have: m.have.map((x) => x.name), missing: m.missing.map((x) => x.name) }; };

test("similar names are not mixed up", () => {
  assert.deepEqual(names("JavaScript"), { have: ["JavaScript"], missing: [] });
  assert.deepEqual(names("Java"), { have: [], missing: ["Java"] });
  assert.deepEqual(names("React Native"), { have: [], missing: ["Mobile apps"] });
  assert.deepEqual(names("React Query"), { have: ["React Query"], missing: [] });
  assert.deepEqual(names("SQL Server"), { have: ["SQL Server"], missing: [] });
  assert.deepEqual(names("MySQL"), { have: ["MySQL"], missing: [] });
  assert.deepEqual(names("GitHub Actions"), { have: ["Automated releases (CI/CD)"], missing: [] });
  assert.deepEqual(names("C#, .NET"), { have: ["C#", ".NET"], missing: [] });
});

test("everyday words are not mistaken for skills", () => {
  assert.deepEqual(names("Go the extra mile, get the rest of the team on board and express your ideas by the end of the day."), { have: [], missing: [] });
  assert.deepEqual(names(""), { have: [], missing: [] });
});

test("Go counts when it is a language", () => {
  assert.deepEqual(names("Go, Rust or Python").missing, ["Go", "Rust"]);
});

test("years of experience are compared honestly", () => {
  assert.equal(names("3-5 years of experience").have[0], "3+ years of experience");
  assert.equal(names("4+ years").have[0], "4+ years of experience");
  assert.equal(names("5+ years of experience").missing[0], "5+ years of experience");
  assert.equal(names("2 years of React and 8 yrs overall").missing[0], "8+ years of experience");
});

test("marks never overlap and stay inside the text", () => {
  for (const { text } of samples) {
    let end = 0;
    for (const mark of matchJob(text).marks) { assert.ok(mark.start >= end && mark.end > mark.start && mark.end <= text.length); end = mark.end; }
  }
});

test("every sample shows matches and at least one honest gap", () => {
  for (const { text } of samples) { const m = matchJob(text); assert.ok(m.have.length >= 8 && m.missing.length >= 1); }
});
