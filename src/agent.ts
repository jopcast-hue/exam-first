import { decide } from "./rules.ts";
import type { Decision, Reader } from "./types.ts";

export type Answer = { decision: Decision; reply: string; error?: string };

const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

export function writeReply(d: Decision): string {
  if (d.action === "quote") return `The total is ${money(d.totalCents)}.`;
  if (d.action === "ask") return `To give you a price I need the ${d.missing.join(" and the ")}, please.`;
  return "Let me check this with a colleague. A person will answer you soon.";
}

/** The agent may only state a price that the rules returned. */
export function checkReply(reply: string, d: Decision): void {
  const amounts = reply.match(/\$\s?[\d.,]*\d/g) ?? [];
  const allowed = d.action === "quote" ? money(d.totalCents) : null;
  for (const a of amounts) if (a !== allowed) throw new Error(`The reply states ${a}, but the rules did not return it`);
}

export async function answer(message: string, reader: Reader): Promise<Answer> {
  let decision: Decision;
  let error: string | undefined;
  try {
    decision = decide(await reader.read(message));
  } catch (e) {
    // If reading fails, a person takes over. The agent never fills the gap.
    decision = { action: "handoff", reason: "reader_failed" };
    error = e instanceof Error ? e.message : String(e);
  }
  const reply = writeReply(decision);
  checkReply(reply, decision);
  return error ? { decision, reply, error } : { decision, reply };
}
