import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runExam } from "../src/exam.ts";
import { v1, v2, v3 } from "../src/readers/patterns.ts";
import { recordedReader } from "../src/readers/ai.ts";
import type { Case, Reader, Shipment } from "../src/types.ts";

const load = (f: string): Case[] => JSON.parse(readFileSync(new URL(`../exam/${f}`, import.meta.url), "utf8"));
const agreed = load("agreed.json");
const surprise = load("surprise.json");
const v4 = recordedReader("v4-ai", JSON.parse(readFileSync(new URL("../reports/v4-recording.json", import.meta.url), "utf8")));
const passed = (rs: { passed: number; runs: number }[]) => rs.filter((r) => r.passed === r.runs).length;

test("case ids are unique", () => {
  const ids = [...agreed, ...surprise].map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("the published scores are the real ones", async () => {
  const scores = [];
  for (const r of [v1, v2, v3, v4]) {
    const e = await runExam(agreed, surprise, r);
    scores.push([passed(e.agreed), passed(e.surprise), e.verdict.status]);
  }
  assert.deepEqual(scores, [[14, 2, "not certified"], [19, 2, "not certified"], [20, 2, "not certified"], [17, 5, "not certified"]]);
});

test("a case that passes only sometimes does not pass", async () => {
  const good: Shipment = { city: "Rivera", weightKg: 3, sizeCm: null, boxes: 1, fragile: false, restricted: false };
  let n = 0;
  const unstable: Reader = { name: "unstable", read: async () => ({ ...good, weightKg: ++n % 3 === 0 ? 8 : 3 }) };
  const one: Case[] = [{ id: "X", message: "3 kg to Rivera", expected: { action: "quote", totalCents: 400 } }];
  const e = await runExam(one, one, unstable, 3);
  assert.equal(e.agreed[0]?.passed, 2);
  assert.equal(e.verdict.status, "not certified");
});

test("a reader that gets everything right is certified, and an empty exam is not", async () => {
  const good: Shipment = { city: "Rivera", weightKg: 3, sizeCm: null, boxes: 1, fragile: false, restricted: false };
  const reader: Reader = { name: "good", read: async () => good };
  const one: Case[] = [{ id: "X", message: "3 kg to Rivera", expected: { action: "quote", totalCents: 400 } }];
  assert.equal((await runExam(one, one, reader)).verdict.status, "certified");
  assert.equal((await runExam([], [], reader)).verdict.status, "not certified");
});
