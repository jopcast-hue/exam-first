import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildDemo } from "../demo/build.ts";

test("the screen uses the current source code (run `npm run demo` if this fails)", () => {
  assert.equal(readFileSync(new URL("../demo/index.html", import.meta.url), "utf8"), buildDemo());
});
