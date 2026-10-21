import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "./client";
import type { AddCartItemRequest, Cart, UpdateCartItemRequest } from "@/types";

export const CART_KEY = ["cart"] as const;

export async function getCart(): Promise<Cart> {
  const { data } = await apiClient.get<Cart>("/cart/me");
  return data;
}

export function useCart(enabled = true) {
  return useQuery({ queryKey: CART_KEY, queryFn: getCart, enabled });
}

export function useAddCartItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: AddCartItemRequest) =>
      apiClient.post<Cart>("/cart/items", body).then((r) => r.data),
    onSuccess: (data) => qc.setQueryData(CART_KEY, data),
  });
}

export function useUpdateCartItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: UpdateCartItemRequest }) =>
      apiClient.patch<Cart>(`/cart/items/${id}`, body).then((r) => r.data),
    onSuccess: (data) => qc.setQueryData(CART_KEY, data),
  });
}

export function useRemoveCartItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiClient.delete(`/cart/items/${id}`).then(() => undefined),
    onSuccess: () => qc.invalidateQueries({ queryKey: CART_KEY }),
  });
}
