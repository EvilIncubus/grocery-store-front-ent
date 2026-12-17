import { useQuery } from "@tanstack/react-query";
import { apiClient } from "./client";
import type {
  Category,
  CategoryTree,
  PageResponse,
  Product,
  ProductFilters,
  ProductType,
  Vendor,
} from "@/types";

function filterParams(filters: ProductFilters, page: number, size: number) {
  const params: Record<string, number | string> = { page, size };
  if (filters.q) params.q = filters.q;
  if (filters.sort) params.sort = filters.sort;
  if (filters.categoryId !== undefined) params.categoryId = filters.categoryId;
  if (filters.productTypeId !== undefined) params.productTypeId = filters.productTypeId;
  if (filters.vendorId !== undefined) params.vendorId = filters.vendorId;
  if (filters.minPrice !== undefined) params.minPrice = filters.minPrice;
  if (filters.maxPrice !== undefined) params.maxPrice = filters.maxPrice;
  return params;
}

export async function fetchProducts(
  filters: ProductFilters,
  page: number,
  size: number,
): Promise<PageResponse<Product>> {
  const { data } = await apiClient.get<PageResponse<Product>>("/product", {
    params: filterParams(filters, page, size),
  });
  return data;
}

export function useProducts(filters: ProductFilters, page: number, size = 12) {
  return useQuery({
    queryKey: ["products", filters, page, size],
    queryFn: () => fetchProducts(filters, page, size),
  });
}

export async function fetchProduct(id: number): Promise<Product> {
  const { data } = await apiClient.get<Product>(`/product/${id}`);
  return data;
}

export function useProduct(id: number) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: () => fetchProduct(id),
    enabled: Number.isFinite(id),
  });
}

export function useCategoryTree() {
  return useQuery({
    queryKey: ["category-tree"],
    queryFn: async () => {
      const { data } = await apiClient.get<CategoryTree[]>("/category/with-product-types");
      return data;
    },
  });
}

export function useVendors() {
  return useQuery({
    queryKey: ["vendors"],
    queryFn: async () => {
      const { data } = await apiClient.get<PageResponse<Vendor>>("/vendor", {
        params: { page: 0, size: 100 },
      });
      return data.content;
    },
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data } = await apiClient.get<PageResponse<Category>>("/category", {
        params: { page: 0, size: 100 },
      });
      return data.content;
    },
  });
}

export function useProductTypes() {
  return useQuery({
    queryKey: ["product-types"],
    queryFn: async () => {
      const { data } = await apiClient.get<PageResponse<ProductType>>("/product-type", {
        params: { page: 0, size: 100 },
      });
      return data.content;
    },
  });
}

/** Products selling cheaper because some units are close to their use-by date. */
export function useDeals() {
  return useQuery({
    queryKey: ["deals"],
    queryFn: async () => (await apiClient.get<Product[]>("/product/deals")).data,
    staleTime: 60_000,
  });
}
