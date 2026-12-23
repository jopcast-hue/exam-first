import assert from "node:assert/strict";
import { test } from "node:test";
import { decide } from "../src/rules.ts";
import type { Shipment } from "../src/types.ts";

const box: Shipment = { city: "Rivera", weightKg: 3, sizeCm: null, boxes: 1, fragile: false, restricted: false };

test("weight limits: 5 kg is included, 5.1 kg pays one more, 30 kg is accepted, 30.1 kg is not", () => {
  assert.deepEqual(decide({ ...box, weightKg: 5 }), { action: "quote", totalCents: 400 });
  assert.deepEqual(decide({ ...box, weightKg: 5.1 }), { action: "quote", totalCents: 450 });
  assert.deepEqual(decide({ ...box, weightKg: 30 }), { action: "quote", totalCents: 1650 });
  assert.deepEqual(decide({ ...box, weightKg: 30.1 }), { action: "handoff", reason: "too_heavy" });
});

test("a reason to stop comes before a question", () => {
  assert.deepEqual(decide({ ...box, city: null, weightKg: null, restricted: true }), { action: "handoff", reason: "restricted" });
  assert.deepEqual(decide({ ...box, city: "Nowhere", weightKg: null }), { action: "handoff", reason: "unknown_city" });
});

test("city names ignore case and spaces", () => {
  assert.deepEqual(decide({ ...box, city: " PUERTO CLARO " }), { action: "quote", totalCents: 400 });
});
