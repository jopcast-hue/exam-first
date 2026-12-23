import { readFileSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { pathToFileURL } from "node:url";

// Puts the real source code inside one HTML file, so the screen opens with a double click.
const read = (f: string) => readFileSync(new URL(f, import.meta.url), "utf8").replaceAll("\r\n", "\n");
const code = (f: string) =>
  stripTypeScriptTypes(read(f)).replace(/^import .*$/gm, "").replace(/^export /gm, "").replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n").trim();

export function buildDemo(): string {
  const parts = ["../src/rules.ts", "../src/agent.ts", "../src/exam.ts", "../src/readers/ai.ts"].map(code);
  // The readers share a helper name with other files, so they get their own scope.
  const readers = `const READERS = (() => {\n${code("../src/readers/patterns.ts")}\nreturn { v1, v2, v3 };\n})();`;
  const data = `const AGREED = ${JSON.stringify(JSON.parse(read("../exam/agreed.json")))};\nconst SURPRISE = ${JSON.stringify(JSON.parse(read("../exam/surprise.json")))};\nconst V4 = ${JSON.stringify(JSON.parse(read("../reports/v4-recording.json")))};`;
  const equal = "const isDeepStrictEqual = (a, b) => JSON.stringify(a) === JSON.stringify(b);";
  return read("./template.html").replace("/*SOURCE*/", () => [equal, ...parts, readers, data].join("\n\n"));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  writeFileSync(new URL("./index.html", import.meta.url), buildDemo());
  console.log("demo/index.html is ready");
}
