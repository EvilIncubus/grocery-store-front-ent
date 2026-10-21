import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "./client";
import type { Batch, BatchRequest, PageResponse, Status } from "@/types";

const BATCHES_KEY = ["batches"] as const;

export function useBatches(page: number, size = 10) {
  return useQuery({
    queryKey: [...BATCHES_KEY, page, size],
    queryFn: async () => {
      const { data } = await apiClient.get<PageResponse<Batch>>("/batch", {
        params: { page, size },
      });
      return data;
    },
  });
}

function useInvalidate() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: BATCHES_KEY });
    // Creating a batch can reactivate a product, so refresh products too.
    qc.invalidateQueries({ queryKey: ["products"] });
  };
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
