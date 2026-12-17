import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { authStorage } from "@/auth/authStorage";
import type { OrderStatus } from "@/types";

export interface OrderPush {
  orderId: number;
  status: OrderStatus;
  kind: string;
}

const API = import.meta.env.VITE_API_BASE ?? "/api";

/**
 * Listens to the order stream while signed in and refreshes whatever shows orders. Uses fetch rather than
 * EventSource so the token goes in a header, never in the URL. Reconnects with a growing pause.
 */
export function useLiveOrders(enabled: boolean, onOrder?: (push: OrderPush) => void) {
  const qc = useQueryClient();
  const handler = useRef(onOrder);
  handler.current = onOrder;

  useEffect(() => {
    if (!enabled || import.meta.env.VITE_USE_MOCKS === "true") return;
    const abort = new AbortController();
    let timer: number | undefined;
    let wait = 2000;

    const refresh = (push: OrderPush) => {
      for (const key of ["orders", "order", "outbox", "stats"]) {
        qc.invalidateQueries({ queryKey: [key] });
      }
      handler.current?.(push);
    };

    const connect = async () => {
      try {
        const response = await fetch(`${API}/events/orders`, {
          headers: { Authorization: `Bearer ${authStorage.getToken()}`, Accept: "text/event-stream" },
          signal: abort.signal,
        });
        // a rejected token will not get better by retrying
        if (response.status === 401 || response.status === 403) return;
        if (!response.ok || !response.body) throw new Error(String(response.status));
        wait = 2000;
        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
        let buffer = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += value;
          const blocks = buffer.split("\n\n");
          buffer = blocks.pop() ?? "";
          for (const block of blocks) {
            if (!/^event:\s*order$/m.test(block)) continue;
            const data = block.match(/^data:(.*)$/m)?.[1];
            if (data) refresh(JSON.parse(data) as OrderPush);
          }
        }
      } catch {
        // network hiccup, server restart or navigation away
      }
      if (!abort.signal.aborted) {
        timer = window.setTimeout(connect, wait);
        wait = Math.min(wait * 2, 30_000);
      }
    };

    void connect();
    return () => {
      abort.abort();
      window.clearTimeout(timer);
    };
  }, [enabled, qc]);
}
