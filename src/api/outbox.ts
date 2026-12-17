import { useQuery } from "@tanstack/react-query";
import { apiClient } from "./client";

export type EmailKind =
  | "ORDER_PLACED"
  | "PAYMENT_RECEIVED"
  | "PAYMENT_FAILED"
  | "PACKING"
  | "ON_THE_WAY"
  | "DELIVERED"
  | "CANCELLED"
  | "NEW_ORDER";

export interface Email {
  id: number;
  recipient: string;
  firstName?: string;
  kind: EmailKind;
  orderId: number;
  total: number;
  createdAt: string;
  /** null on older rows, which were all customer mail */
  audience?: "CUSTOMER" | "STAFF" | null;
}

export function useOutbox() {
  return useQuery({ queryKey: ["outbox"], queryFn: async () => (await apiClient.get<Email[]>("/outbox")).data });
}
