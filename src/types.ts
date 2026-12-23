/** What the reader understood from the message. Null means "the customer did not say". */
export type Shipment = {
  city: string | null;
  weightKg: number | null;
  sizeCm: [number, number, number] | null;
  boxes: number;
  fragile: boolean;
  restricted: boolean;
};

export type Decision =
  | { action: "quote"; totalCents: number }
  | { action: "ask"; missing: ("city" | "weight")[] }
  | { action: "handoff"; reason: "restricted" | "unknown_city" | "too_heavy" | "reader_failed" };

/** A reader only reads. It never decides and it never sees a price. */
export type Reader = { name: string; read(message: string): Promise<Shipment> };

export type Case = { id: string; message: string; expected: Decision; critical?: boolean; note?: string };
