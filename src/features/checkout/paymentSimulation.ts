/**
 * Holds the outcome the tester picked in the "Dev: payment outcome" switch when running against the
 * real backend (whose payment gateway is a mock). Sent as `simulateOutcome` on POST /payments.
 */
export type SimulatedOutcome = "SUCCESS" | "FAILED";

let current: SimulatedOutcome = "SUCCESS";

export const paymentSimulation = {
  enabled: import.meta.env.VITE_PAYMENT_SIMULATION !== "false",
  get(): SimulatedOutcome {
    return current;
  },
  set(v: SimulatedOutcome) {
    current = v;
  },
};
