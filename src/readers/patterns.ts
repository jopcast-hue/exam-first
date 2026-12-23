import type { Reader, Shipment } from "../types.ts";
import { KNOWN_CITIES } from "../rules.ts";

const NUMBER_WORDS: Record<string, number> = { two: 2, three: 3, four: 4, five: 5 };

function findCity(text: string): string | null {
  const known = KNOWN_CITIES.find((c) => text.toLowerCase().includes(c));
  if (known) return known;
  // A capitalized name after "to" is a place we do not know, not a missing place.
  return text.match(/\bto ([A-Z]\w+(?: [A-Z]\w+)*)/)?.[1] ?? null;
}

function findWeight(text: string): number | null {
  const kg = text.match(/(\d+(?:\.\d+)?)\s*kg/i)?.[1];
  return kg ? Number(kg) : null;
}

const base = (text: string): Shipment => ({
  city: findCity(text),
  weightKg: findWeight(text),
  sizeCm: null,
  boxes: 1,
  fragile: /fragile/i.test(text),
  restricted: /batter|liquid/i.test(text),
});

/** v1: city, weight and two keywords. */
export const v1: Reader = { name: "v1-keywords", read: async (text) => base(text) };

/** v2: adds sizes, several boxes and more words. */
function readV2(text: string): Shipment {
  const size = text.match(/(\d+)\s*x\s*(\d+)\s*x\s*(\d+)/i);
  const boxes = text.match(/\b(\d+|two|three|four|five) boxes/i)?.[1]?.toLowerCase();
  return {
    ...base(text),
    sizeCm: size ? [Number(size[1]), Number(size[2]), Number(size[3])] : null,
    boxes: boxes ? (NUMBER_WORDS[boxes] ?? Number(boxes)) : 1,
    fragile: /fragile|glass|handle with care/i.test(text),
    restricted: /batter|liquid|perfume/i.test(text),
  };
}
export const v2: Reader = { name: "v2-patterns", read: async (text) => readV2(text) };

/** v3: understands "not fragile". */
export const v3: Reader = {
  name: "v3-negation",
  read: async (text) => {
    const s = readV2(text);
    return { ...s, fragile: s.fragile && !/not fragile/i.test(text) };
  },
};
