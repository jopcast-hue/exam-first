import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { runExam, score, type Report } from "./exam.ts";
import { aiReader, recordedReader, type Recording } from "./readers/ai.ts";
import { v1, v2, v3 } from "./readers/patterns.ts";
import type { Case, Decision, Reader } from "./types.ts";

const load = (f: string): Case[] => JSON.parse(readFileSync(new URL(`../exam/${f}`, import.meta.url), "utf8"));
const agreed = load("agreed.json");
const surprise = load("surprise.json");

const show = (d: Decision) =>
  d.action === "quote" ? `$${(d.totalCents / 100).toFixed(2)}` : d.action === "ask" ? `ask: ${d.missing.join(", ")}` : `person: ${d.reason}`;

// "--ai" calls the real service once per case and saves what it understood. Without it, that recording is used.
const file = new URL("../reports/v5-recording.json", import.meta.url);
if (process.argv.includes("--ai")) {
  const url = process.env.AI_READER_URL;
  if (!url) {
    console.error("Set AI_READER_URL first: the address of the service that reads the messages.");
    process.exit(1);
  }
  const reader = aiReader(url, randomUUID());
  const recording: Recording = { date: new Date().toISOString().slice(0, 10), forms: {} };
  for (const c of [...agreed, ...surprise]) {
    try {
      recording.forms[c.message] = await reader.read(c.message);
    } catch (e) {
      console.error(`${c.id}: ${e instanceof Error ? e.message : e}`);
    }
  }
  writeFileSync(file, JSON.stringify(recording, null, 1) + "\n");
}
const recorded = (name: string, at: URL): Reader[] => (existsSync(at) ? [recordedReader(name, JSON.parse(readFileSync(at, "utf8")))] : []);
const all = [v1, v2, v3, ...recorded("v4-ai", new URL("../reports/v4-recording.json", import.meta.url)), ...recorded("v5-ai", file)];
const readers: { reader: Reader; runs: number }[] = all.map((reader) => ({ reader, runs: 1 }));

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
writeFileSync(new URL("../reports/latest.md", import.meta.url), text);

// The same exam as a page that a client can read.
const page = (title: string, list: Case[]) => [
  `## ${title}`, "", "| Case | The customer writes | Correct answer | Can never fail |", "|---|---|---|---|",
  ...list.map((c) => `| ${c.id} | ${c.message} | ${show(c.expected)}${c.note ? ` (${c.note.charAt(0).toLowerCase()}${c.note.slice(1)})` : ""} | ${c.critical ? "Yes" : ""} |`), "",
];
writeFileSync(new URL("../exam/README.md", import.meta.url), [
  "# The exam", "", "This page is written by `npm run exam` from the two JSON files in this folder.", "",
  ...page("Agreed with Marta", agreed), ...page("Surprise messages", surprise),
].join("\n"));
