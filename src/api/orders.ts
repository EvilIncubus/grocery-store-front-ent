import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "./client";
import type {
  CreateOrderRequest,
  Order,
  OrderStatus,
  PageResponse,
} from "@/types";
import { CART_KEY } from "./cart";

export async function createOrder(body: CreateOrderRequest): Promise<Order> {
  const { data } = await apiClient.post<Order>("/orders", body);
  return data;
}

export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createOrder,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: CART_KEY });
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

export function useMyOrders(page: number, size = 10) {
  return useQuery({
    queryKey: ["orders", "me", page, size],
    queryFn: async () => {
      const { data } = await apiClient.get<PageResponse<Order>>("/orders/me", {
        params: { page, size },
      });
      return data;
    },
  });
}

export async function fetchOrders(status: OrderStatus | null, page: number, size: number) {
  const params: Record<string, string | number> = { page, size };
  if (status) params.status = status;
  const { data } = await apiClient.get<PageResponse<Order>>("/orders", { params });
  return data;
}

export function useAllOrders(status: OrderStatus | null, page: number, size = 10) {
  return useQuery({
    queryKey: ["orders", "all", status, page, size],
    queryFn: () => fetchOrders(status, page, size),
  });
}

export function useOrder(id: number) {
  return useQuery({
    queryKey: ["order", id],
    queryFn: async () => {
      const { data } = await apiClient.get<Order>(`/orders/${id}`);
      return data;
    },
    enabled: Number.isFinite(id),
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: OrderStatus }) =>
      apiClient.patch<Order>(`/orders/${id}/status`, { status }).then((r) => r.data),
    onSuccess: (order) => {
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.setQueryData(["order", order.id], order);
    },
  });
}

export function useCancelOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      apiClient.post<Order>(`/orders/${id}/cancel`).then((r) => r.data),
    onSuccess: (order) => {
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.setQueryData(["order", order.id], order);
    },
  });
}
