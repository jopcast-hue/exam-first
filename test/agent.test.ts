import assert from "node:assert/strict";
import { test } from "node:test";
import { answer, checkReply } from "../src/agent.ts";
import type { Reader } from "../src/types.ts";

test("if the reader fails, a person takes over and no price is stated", async () => {
  const broken: Reader = { name: "broken", read: async () => { throw new Error("timeout"); } };
  const a = await answer("3 kg to Rivera", broken);
  assert.deepEqual(a.decision, { action: "handoff", reason: "reader_failed" });
  assert.equal(a.error, "timeout");
  assert.doesNotMatch(a.reply, /\$/);
});

test("a price that the rules did not return is blocked", () => {
  assert.throws(() => checkReply("The total is $3.00.", { action: "quote", totalCents: 400 }));
  assert.throws(() => checkReply("About $ 4", { action: "ask", missing: ["weight"] }));
  assert.doesNotThrow(() => checkReply("The total is $4.00.", { action: "quote", totalCents: 400 }));
});
