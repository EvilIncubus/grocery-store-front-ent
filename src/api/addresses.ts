import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "./client";
import type { Address, AddressRequest } from "@/types";

export const ADDRESSES_KEY = ["addresses"] as const;

export async function fetchAddresses(): Promise<Address[]> {
  const { data } = await apiClient.get<Address[]>("/addresses");
  return data;
}

export function useAddresses() {
  return useQuery({ queryKey: ADDRESSES_KEY, queryFn: fetchAddresses });
}

export function useCreateAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: AddressRequest) =>
      apiClient.post<Address>("/addresses", body).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ADDRESSES_KEY }),
  });
}

export function useUpdateAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: AddressRequest }) =>
      apiClient.patch<Address>(`/addresses/${id}`, body).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ADDRESSES_KEY }),
  });
}

export function useDeleteAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiClient.delete(`/addresses/${id}`).then(() => undefined),
    onSuccess: () => qc.invalidateQueries({ queryKey: ADDRESSES_KEY }),
  });
}
