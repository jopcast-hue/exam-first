import assert from "node:assert/strict";
import { test } from "node:test";
import { answer } from "../src/agent.ts";
import { claudeReader, parseShipment } from "../src/readers/claude.ts";

// No network here: these tests check our side of the contract, not the quality of the model.
const form = { city: "Rivera", weightKg: 3, sizeCm: null, boxes: 1, fragile: false, restricted: false };
const reply = (body: unknown, status = 200) => (async () => new Response(JSON.stringify(body), { status })) as typeof fetch;
const message = (value: unknown, stop_reason = "end_turn") => ({ stop_reason, content: [{ type: "text", text: JSON.stringify(value) }] });

test("a valid form becomes a price from the rules", async () => {
  const a = await answer("3 kg to Rivera", claudeReader("test-key", "test-model", reply(message(form))));
  assert.deepEqual(a.decision, { action: "quote", totalCents: 400 });
});

test("an API error, a cut answer or an invalid form goes to a person", async () => {
  for (const send of [reply({}, 529), reply(message(form, "max_tokens")), reply(message({ ...form, weightKg: -3 }))]) {
    const a = await answer("3 kg to Rivera", claudeReader("test-key", "test-model", send));
    assert.deepEqual(a.decision, { action: "handoff", reason: "reader_failed" });
  }
});

test("the form is checked field by field", () => {
  assert.throws(() => parseShipment({ ...form, boxes: 1.5 }), /boxes/);
  assert.throws(() => parseShipment({ ...form, city: "" }), /city/);
  assert.throws(() => parseShipment({ ...form, sizeCm: { length: 10, width: 10 } }), /size/);
  assert.deepEqual(parseShipment({ ...form, sizeCm: { length: 10, width: 20, height: 30 } }).sizeCm, [10, 20, 30]);
});
