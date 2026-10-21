import { db } from "./db";
import type { PaymentState } from "@/types";

/** Dev-only knob so both payment outcomes are demoable (used by the FE-15 toggle). */
export const mockConfig = {
  get paymentOutcome(): "SUCCESS" | "FAILED" {
    return db.config.paymentOutcome;
  },
  set paymentOutcome(v: "SUCCESS" | "FAILED") {
    db.config.paymentOutcome = v;
  },
};

export function outcomeAsState(): PaymentState {
  return db.config.paymentOutcome;
}
