import { readFileSync, writeFileSync } from "node:fs";
import { runExam, score, type Report } from "./exam.ts";
import { claudeReader } from "./readers/claude.ts";
import { v1, v2, v3 } from "./readers/patterns.ts";
import type { Case, Decision, Reader } from "./types.ts";

const load = (f: string): Case[] => JSON.parse(readFileSync(new URL(`../exam/${f}`, import.meta.url), "utf8"));
const agreed = load("agreed.json");
const surprise = load("surprise.json");

const useClaude = process.argv.includes("--claude");
const key = process.env.ANTHROPIC_API_KEY;
if (useClaude && !key) {
  console.error("Set ANTHROPIC_API_KEY first. The key is read from the environment and never saved.");
  process.exit(1);
}

const show = (d: Decision) =>
  d.action === "quote" ? `$${(d.totalCents / 100).toFixed(2)}` : d.action === "ask" ? `ask: ${d.missing.join(", ")}` : `person: ${d.reason}`;

const readers: { reader: Reader; runs: number }[] = [v1, v2, v3].map((reader) => ({ reader, runs: 1 }));
// A model can answer differently each time, so every case runs three times.
if (useClaude && key) readers.push({ reader: claudeReader(key), runs: 3 });

const reports: Report[] = [];
for (const { reader, runs } of readers) reports.push(await runExam(agreed, surprise, reader, runs));

const lines = [
  "# Exam report",
  "",
  "| Reader | Runs per case | Agreed exam | Surprise cases | Result |",
  "|---|---|---|---|---|",
  ...reports.map((r) => `| ${r.reader} | ${r.runs} | ${score(r.agreed)} | ${score(r.surprise)} | ${r.verdict.status} |`),
];
const cases = new Map([...agreed, ...surprise].map((c) => [c.id, c]));
for (const r of reports) {
  const failed = [...r.agreed, ...r.surprise].filter((c) => c.passed < c.runs);
  if (!failed.length) continue;
  lines.push("", `## ${r.reader}: what failed`, "", "| Case | Message | Expected | Got | Passed |", "|---|---|---|---|---|");
  for (const f of failed) {
    const c = cases.get(f.id)!;
    lines.push(`| ${f.id}${f.critical ? " (critical)" : ""} | ${c.message} | ${show(c.expected)} | ${show(f.got)} | ${f.passed}/${f.runs} |`);
  }
}
const text = lines.join("\n") + "\n";
console.log(text);
const errors = new Set(reports.flatMap((r) => [...r.agreed, ...r.surprise].flatMap((c) => c.errors)));
for (const e of errors) console.error(`Reader error: ${e}`);
writeFileSync(new URL(`../reports/${useClaude ? "with-claude" : "latest"}.md`, import.meta.url), text);

// The same exam as a page that a client can read.
const page = (title: string, list: Case[]) => [
  `## ${title}`, "", "| Case | The customer writes | Correct answer | Can never fail |", "|---|---|---|---|",
  ...list.map((c) => `| ${c.id} | ${c.message} | ${show(c.expected)}${c.note ? ` (${c.note.charAt(0).toLowerCase()}${c.note.slice(1)})` : ""} | ${c.critical ? "Yes" : ""} |`), "",
];
writeFileSync(new URL("../exam/README.md", import.meta.url), [
  "# The exam", "", "This page is written by `npm run exam` from the two JSON files in this folder.", "",
  ...page("Agreed with Marta", agreed), ...page("Surprise messages", surprise),
].join("\n"));
