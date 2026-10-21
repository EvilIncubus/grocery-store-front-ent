import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";

export const worker = setupWorker(...handlers);

/** Start MSW; unmatched requests pass through to the network. */
export async function startMockWorker(): Promise<void> {
  await worker.start({ onUnhandledFrame: "bypass" });
}
