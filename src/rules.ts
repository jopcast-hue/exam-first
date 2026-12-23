import type { Decision, Shipment } from "./types.ts";

// Marta's spreadsheet, written as code. Same input, same price, every time.
const ZONES = {
  local: { base: 400, extraPerKg: 50 },
  regional: { base: 700, extraPerKg: 80 },
  island: { base: 1500, extraPerKg: 200 },
};
const CITIES: Record<string, keyof typeof ZONES> = {
  rivera: "local",
  "puerto claro": "local",
  "alta vista": "regional",
  "monte sol": "regional",
  "isla brava": "island",
};
const INCLUDED_KG = 5;
const MAX_KG = 30;

export const KNOWN_CITIES = Object.keys(CITIES);

export function decide(s: Shipment): Decision {
  // Reasons to stop come before missing data: nobody should answer three questions to hear "no".
  if (s.restricted) return { action: "handoff", reason: "restricted" };
  const zoneName = s.city === null ? undefined : CITIES[s.city.trim().toLowerCase()];
  if (s.city !== null && !zoneName) return { action: "handoff", reason: "unknown_city" };
  if (s.weightKg !== null && s.weightKg > MAX_KG) return { action: "handoff", reason: "too_heavy" };

  const missing: ("city" | "weight")[] = [];
  if (!zoneName) missing.push("city");
  if (s.weightKg === null) missing.push("weight");
  if (!zoneName || s.weightKg === null) return { action: "ask", missing };

  const zone = ZONES[zoneName];
  const volumeKg = s.sizeCm ? (s.sizeCm[0] * s.sizeCm[1] * s.sizeCm[2]) / 5000 : 0;
  const billableKg = Math.ceil(Math.max(s.weightKg, volumeKg));
  let box = zone.base + Math.max(0, billableKg - INCLUDED_KG) * zone.extraPerKg;
  if (s.fragile) box = Math.round(box * 1.15);
  const nextBoxes = (s.boxes - 1) * Math.round(box * 0.9);
  return { action: "quote", totalCents: box + nextBoxes };
}
