import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "./client";
import type {
  Batch,
  ExpiryReport,
  PurchaseOrderRequest,
  RestockSuggestion,
  WriteOffResult,
} from "@/types";

/** Everything stock-related a purchase, delivery or write-off can change. */
export function useInvalidateStock() {
  const qc = useQueryClient();
  return () => {
    for (const key of ["batches", "products", "product", "restock", "expiry", "deals", "stats", "cart"]) {
      qc.invalidateQueries({ queryKey: [key] });
    }
  };
}

export function useRestock() {
  return useQuery({
    queryKey: ["restock"],
    queryFn: async () => (await apiClient.get<RestockSuggestion[]>("/stock/restock")).data,
  });
}

export function useExpiry() {
  return useQuery({
    queryKey: ["expiry"],
    queryFn: async () => (await apiClient.get<ExpiryReport>("/stock/expiry")).data,
  });
}

export function usePurchaseOrder() {
  const invalidate = useInvalidateStock();
  return useMutation({
    mutationFn: (body: PurchaseOrderRequest) =>
      apiClient.post<Batch[]>("/stock/purchase-orders", body).then((r) => r.data),
    onSuccess: invalidate,
  });
}

export function useWriteOffExpired() {
  const invalidate = useInvalidateStock();
  return useMutation({
    mutationFn: () => apiClient.post<WriteOffResult>("/stock/write-off-expired").then((r) => r.data),
    onSuccess: invalidate,
  });
}
