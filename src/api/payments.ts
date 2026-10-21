import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "./client";
import type { Payment, PaymentRequest } from "@/types";
import { CART_KEY } from "./cart";

export async function pay(body: PaymentRequest): Promise<Payment> {
  const { data } = await apiClient.post<Payment>("/payments", body);
  return data;
}

export function usePay() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: pay,
    onSuccess: (payment) => {
      qc.invalidateQueries({ queryKey: ["order", payment.orderId] });
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.invalidateQueries({ queryKey: CART_KEY });
    },
  });
}
