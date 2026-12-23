import assert from "node:assert/strict";
import { test } from "node:test";
import { answer } from "../src/agent.ts";
import { aiReader, parseShipment } from "../src/readers/ai.ts";

// No network here: these tests check our side of the contract. The exam checks the quality of the reading.
const form = { city: "Rivera", weightKg: 3, sizeCm: null, boxes: 1, fragile: false, restricted: false };
const send = (body: unknown, status = 200) => (async () => new Response(JSON.stringify(body), { status })) as typeof fetch;
const reader = (body: unknown, status?: number) => aiReader("https://example.test", "visitor", send(body, status));

test("a valid form becomes a price from the rules", async () => {
  const a = await answer("3 kg to Rivera", reader({ reply: JSON.stringify(form), limited: false }));
  assert.deepEqual(a.decision, { action: "quote", totalCents: 400 });
});

test("an error, a daily limit, plain text or an invalid form goes to a person", async () => {
  const bad = [reader({}, 500), reader({ reply: "", limited: true }), reader({ reply: "The price is $1" }), reader({ reply: JSON.stringify({ ...form, weightKg: -3 }) })];
  for (const r of bad) assert.deepEqual((await answer("3 kg to Rivera", r)).decision, { action: "handoff", reason: "reader_failed" });
});

test("the form is checked field by field", () => {
  assert.throws(() => parseShipment({ ...form, boxes: 1.5 }), /boxes/);
  assert.throws(() => parseShipment({ ...form, city: "" }), /city/);
  assert.throws(() => parseShipment({ ...form, sizeCm: { length: 10, width: 10 } }), /size/);
  assert.deepEqual(parseShipment({ ...form, sizeCm: { length: 10, width: 20, height: 30 } }).sizeCm, [10, 20, 30]);
});

test("the message is sent as data to read, not as a question to answer", async () => {
  let sent = "";
  const spy = (async (_: unknown, init: RequestInit) => { sent = JSON.parse(String(init.body)).message; return new Response(JSON.stringify({ reply: JSON.stringify(form) })); }) as typeof fetch;
  await aiReader("https://example.test", "visitor", spy).read("How much?");
  assert.match(sent, /Do not answer it\.\n"""How much\?"""$/);
});
