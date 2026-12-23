import { isDeepStrictEqual } from "node:util";
import { answer } from "./agent.ts";
import type { Case, Decision, Reader } from "./types.ts";

export type CaseResult = { id: string; critical: boolean; passed: number; runs: number; got: Decision; errors: string[] };
export type Report = { reader: string; runs: number; agreed: CaseResult[]; surprise: CaseResult[]; verdict: Verdict };
export type Verdict = { status: "certified" | "not certified"; reasons: string[] };

const ok = (r: CaseResult) => r.passed === r.runs;
export const score = (rs: CaseResult[]) => `${rs.filter(ok).length}/${rs.length}`;

async function runCases(cases: Case[], reader: Reader, runs: number): Promise<CaseResult[]> {
  const out: CaseResult[] = [];
  for (const c of cases) {
    let passed = 0;
    let wrong: Decision | undefined;
    const errors: string[] = [];
    for (let i = 0; i < runs; i++) {
      const a = await answer(c.message, reader);
      if (a.error) errors.push(a.error);
      if (isDeepStrictEqual(a.decision, c.expected)) passed++;
      else wrong = a.decision;
    }
    out.push({ id: c.id, critical: c.critical ?? false, passed, runs, got: wrong ?? c.expected, errors });
  }
  return out;
}

export function judge(agreed: CaseResult[], surprise: CaseResult[]): Verdict {
  const reasons: string[] = [];
  if (!agreed.length || !surprise.length) reasons.push("an exam without cases proves nothing");
  const failed = agreed.filter((r) => !ok(r));
  const critical = [...agreed, ...surprise].filter((r) => r.critical && !ok(r));
  if (critical.length) reasons.push(`critical cases failed: ${critical.map((r) => r.id).join(", ")}`);
  if (failed.length) reasons.push(`agreed cases failed: ${failed.map((r) => r.id).join(", ")}`);
  const missed = surprise.filter((r) => !ok(r));
  if (missed.length) reasons.push(`surprise cases failed: ${missed.map((r) => r.id).join(", ")}`);
  return { status: reasons.length ? "not certified" : "certified", reasons };
}

export async function runExam(agreed: Case[], surprise: Case[], reader: Reader, runs = 1): Promise<Report> {
  const a = await runCases(agreed, reader, runs);
  const s = await runCases(surprise, reader, runs);
  return { reader: reader.name, runs, agreed: a, surprise: s, verdict: judge(a, s) };
}
