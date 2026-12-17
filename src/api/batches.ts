import { useMutation, useQuery } from "@tanstack/react-query";
import { apiClient } from "./client";
import type { Batch, BatchRequest, BatchStage, PageResponse, ReceiveRequest, Status } from "@/types";
import { useInvalidateStock } from "./stock";

const BATCHES_KEY = ["batches"] as const;

export function useBatches(page: number, size = 10, stage?: BatchStage) {
  return useQuery({
    queryKey: [...BATCHES_KEY, page, size, stage ?? "all"],
    queryFn: async () => {
      const { data } = await apiClient.get<PageResponse<Batch>>("/batch", {
        params: { page, size, stage },
      });
      return data;
    },
  });
}

function useInvalidate() {
  // a batch can reactivate a product and changes stock, deals and suggestions
  return useInvalidateStock();
}

export function useCreateBatch() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (body: BatchRequest) => apiClient.post<Batch>("/batch", body).then((r) => r.data),
    onSuccess: invalidate,
  });
}

export function useSetBatchStatus() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: Status }) =>
      apiClient.patch<Batch>(`/batch/${id}/status`, { status }).then((r) => r.data),
    onSuccess: invalidate,
  });
}

export function useDeleteBatch() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: number) => apiClient.delete(`/batch/${id}`).then(() => undefined),
    onSuccess: invalidate,
  });
}

export function useReceiveBatch() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: ReceiveRequest }) =>
      apiClient.post<Batch>(`/batch/${id}/receive`, body).then((r) => r.data),
    onSuccess: invalidate,
  });
}

export function useWriteOffBatch() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (id: number) => apiClient.post<Batch>(`/batch/${id}/write-off`).then((r) => r.data),
    onSuccess: invalidate,
  });
}
