import { translateError } from "@/i18n/errors";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "./client";
import { useAuth } from "@/auth/AuthContext";
import type {
  BasketFill,
  DeliverySlot,
  Product,
  PromoCode,
  PromoRequest,
  Quote,
  Recipe,
  Review,
  Reviews,
} from "@/types";

const get = async <T>(url: string) => (await apiClient.get<T>(url)).data;

/** The message the API sent with a failed request, if any. */
export function apiMessage(error: unknown): string | undefined {
  const message = (error as { response?: { data?: { message?: string } } } | null)?.response?.data?.message;
  return message === undefined ? undefined : translateError(message);
}

// --- checkout ---
export function useDeliverySlots() {
  return useQuery({ queryKey: ["slots"], queryFn: () => get<DeliverySlot[]>("/delivery/slots") });
}

/** What the basket costs with an optional promo code; re-asked whenever the basket total changes. */
export function useQuote(promoCode: string | null, basketTotal: number) {
  return useQuery({
    queryKey: ["quote", promoCode, basketTotal],
    queryFn: async () => (await apiClient.post<Quote>("/checkout/quote", { promoCode })).data,
    enabled: basketTotal > 0,
    placeholderData: keepPreviousData,
    retry: false,
  });
}

export function usePromoCodes() {
  return useQuery({ queryKey: ["promos"], queryFn: () => get<PromoCode[]>("/promo-codes") });
}

export function useCreatePromo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: PromoRequest) => apiClient.post<PromoCode>("/promo-codes", body).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["promos"] }),
  });
}

export function useSetPromoActive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      apiClient.patch<PromoCode>(`/promo-codes/${id}/status`, { status: active ? "ACTIVE" : "INACTIVE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["promos"] }),
  });
}

// --- favourites, buy again, reorder, recipes ---
export function useIsCustomer() {
  return useAuth().user?.role === "CUSTOMER";
}

export function useFavourites() {
  const customer = useIsCustomer();
  const userId = useAuth().user?.id;
  return useQuery({
    queryKey: ["favourites", userId],
    queryFn: () => get<Product[]>("/favourites"),
    enabled: customer,
    staleTime: 60_000,
  });
}

export function useToggleFavourite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, on }: { productId: number; on: boolean }) =>
      on ? apiClient.put(`/favourites/${productId}`) : apiClient.delete(`/favourites/${productId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["favourites"] }),
  });
}

export function useBuyAgain() {
  const userId = useAuth().user?.id;
  return useQuery({ queryKey: ["buy-again", userId], queryFn: () => get<Product[]>("/buy-again") });
}

function useFillBasket(url: (id: string | number) => string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string | number) => apiClient.post<BasketFill>(url(id)).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
  });
}

export const useReorder = () => useFillBasket((id) => `/orders/${id}/reorder`);
export const useAddRecipe = () => useFillBasket((slug) => `/recipes/${slug}/basket`);

export function useRecipes() {
  return useQuery({ queryKey: ["recipes"], queryFn: () => get<Recipe[]>("/recipes") });
}

export function useRecipe(slug: string) {
  return useQuery({ queryKey: ["recipes", slug], queryFn: () => get<Recipe>(`/recipes/${slug}`) });
}

// --- reviews ---
export function useReviews(productId: number) {
  const userId = useAuth().user?.id;
  return useQuery({
    queryKey: ["reviews", productId, userId ?? 0],
    queryFn: () => get<Reviews>(`/product/${productId}/reviews`),
  });
}

function useReviewsChanged() {
  const qc = useQueryClient();
  return () => {
    for (const key of ["reviews", "product", "products"]) {
      qc.invalidateQueries({ queryKey: [key] });
    }
  };
}

export function useSaveReview(productId: number) {
  const changed = useReviewsChanged();
  return useMutation({
    mutationFn: (body: { rating: number; comment?: string }) =>
      apiClient.post<Review>(`/product/${productId}/reviews`, body).then((r) => r.data),
    onSuccess: changed,
  });
}

export function useDeleteReview() {
  const changed = useReviewsChanged();
  return useMutation({ mutationFn: (id: number) => apiClient.delete(`/reviews/${id}`), onSuccess: changed });
}
