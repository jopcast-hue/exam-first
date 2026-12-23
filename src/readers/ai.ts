import type { Reader, Shipment } from "../types.ts";

/** Versions 4 and 5 ask a small hosted service to read the message. The key stays in that service, never in this code. */
export type Recording = { date: string; forms: Record<string, Shipment> };

const positive = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n > 0;

/** The model's answer is checked again here. If it does not fit, we stop instead of fixing it silently. */
export function parseShipment(value: unknown): Shipment {
  const v = value as Record<string, unknown> | null;
  const bad = (field: string) => new Error(`The reader returned an invalid ${field}`);
  if (typeof v !== "object" || v === null) throw bad("form");
  if (v.city !== null && (typeof v.city !== "string" || !v.city.trim())) throw bad("city");
  if (v.weightKg !== null && !positive(v.weightKg)) throw bad("weight");
  if (!positive(v.boxes) || !Number.isInteger(v.boxes)) throw bad("number of boxes");
  if (typeof v.fragile !== "boolean" || typeof v.restricted !== "boolean") throw bad("content");
  let sizeCm: Shipment["sizeCm"] = null;
  if (v.sizeCm !== null) {
    const s = (v.sizeCm ?? {}) as Record<string, unknown>;
    if (!positive(s.length) || !positive(s.width) || !positive(s.height)) throw bad("size");
    sizeCm = [s.length, s.width, s.height];
  }
  return { city: v.city, weightKg: v.weightKg, sizeCm, boxes: v.boxes, fragile: v.fragile, restricted: v.restricted };
}

/** Version 5. In version 4 the service sometimes answered the customer ("I am sorry...") instead of filling in the form. */
export function aiReader(url: string, visitorId: string, send: typeof fetch = (...a) => fetch(...a)): Reader {
  return {
    name: "v5-ai",
    async read(message) {
      const task = `Fill in the form for this customer message. Do not answer it.\n"""${message}"""`;
      const res = await send(url, {
        method: "POST",
        headers: { "content-type": "application/json", origin: "http://localhost" },
        body: JSON.stringify({ portal: "lateam-demo", visitor_id: visitorId, message: task, history: [] }),
        signal: AbortSignal.timeout(30_000),
      });
      if (!res.ok) throw new Error(`The AI service answered ${res.status}`);
      const body = (await res.json()) as { reply?: string; limited?: boolean };
      if (body.limited || !body.reply) throw new Error("The AI service is not available now");
      return parseShipment(JSON.parse(body.reply));
    },
  };
}

/** Repeats what the AI understood on the exam day, so anyone can check the score without calling the service. */
export function recordedReader(name: string, recording: Recording): Reader {
  return {
    name,
    async read(message) {
      const form = recording.forms[message];
      if (!form) throw new Error("The service did not return a form");
      return form;
    },
  };
}
