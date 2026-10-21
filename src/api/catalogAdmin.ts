import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { apiClient } from "./client";
import type {
  Category,
  CategoryRequest,
  Product,
  ProductRequest,
  ProductType,
  ProductTypeRequest,
  Status,
  Vendor,
  VendorRequest,
} from "@/types";

/** Builds the standard create/update/setStatus/hardDelete mutation set for one catalog resource. */
function makeResourceHooks<TReq>(path: string, invalidates: QueryKey[]) {
  function useInvalidate() {
    const qc = useQueryClient();
    return () => invalidates.forEach((key) => qc.invalidateQueries({ queryKey: key }));
  }

  return {
    useCreate() {
      const invalidate = useInvalidate();
      return useMutation({
        mutationFn: (body: TReq) => apiClient.post(`/${path}`, body).then((r) => r.data),
        onSuccess: invalidate,
      });
    },
    useUpdate() {
      const invalidate = useInvalidate();
      return useMutation({
        mutationFn: ({ id, body }: { id: number; body: TReq }) =>
          apiClient.patch(`/${path}/${id}`, body).then((r) => r.data),
        onSuccess: invalidate,
      });
    },
    useSetStatus() {
      const invalidate = useInvalidate();
      return useMutation({
        mutationFn: ({ id, status }: { id: number; status: Status }) =>
          apiClient.patch(`/${path}/${id}/status`, { status }).then((r) => r.data),
        onSuccess: invalidate,
      });
    },
    useHardDelete() {
      const invalidate = useInvalidate();
      return useMutation({
        mutationFn: (id: number) => apiClient.delete(`/${path}/${id}`).then(() => undefined),
        onSuccess: invalidate,
      });
    },
  };
}

export const categoryHooks = makeResourceHooks<CategoryRequest>("category", [
  ["categories"],
  ["category-tree"],
]);

export const productTypeHooks = makeResourceHooks<ProductTypeRequest>("product-type", [
  ["product-types"],
  ["category-tree"],
]);

export const productHooks = makeResourceHooks<ProductRequest>("product", [["products"]]);

export const vendorHooks = makeResourceHooks<VendorRequest>("vendor", [["vendors"]]);

// Re-exported for type inference at call sites.
export type { Category, Product, ProductType, Vendor };
