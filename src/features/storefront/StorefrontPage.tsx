import { useState } from "react";
import {
  Alert,
  Center,
  Container,
  Group,
  Loader,
  Pagination,
  SimpleGrid,
  Text,
  Title,
} from "@mantine/core";
import type { ProductFilters } from "@/types";
import { useProducts } from "@/api/catalog";
import { useAddToCart } from "@/features/cart/useAddToCart";
import { ProductCard } from "./ProductCard";
import { FilterBar } from "./FilterBar";

export function StorefrontPage() {
  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState<ProductFilters>({});

  // Inverted price range is never sent; backend would 400 and the grid would error.
  const priceInvalid =
    filters.minPrice !== undefined &&
    filters.maxPrice !== undefined &&
    filters.minPrice > filters.maxPrice;
  const queryFilters = priceInvalid ? { ...filters, minPrice: undefined, maxPrice: undefined } : filters;

  const { data, isLoading, isError } = useProducts(queryFilters, page);

  const changeFilters = (next: ProductFilters) => {
    setFilters(next);
    setPage(0);
  };
  const { add, isPending, pendingProductId } = useAddToCart();

  return (
    <Container size="xl" py="md">
      <Group justify="space-between" mb="md">
        <Title order={2}>Fresh groceries</Title>
        {data && (
          <Text c="dimmed" size="sm">
            {data.totalElements} products
          </Text>
        )}
      </Group>

      <FilterBar value={filters} onChange={changeFilters} />

      {isLoading && (
        <Center py="xl">
          <Loader />
        </Center>
      )}

      {isError && <Alert color="red">Couldn't load products. Please try again.</Alert>}

      {data && data.content.length === 0 && (
        <Text c="dimmed">No products match right now.</Text>
      )}

      {data && data.content.length > 0 && (
        <>
          <SimpleGrid cols={{ base: 1, xs: 2, sm: 3, lg: 4 }} spacing="md">
            {data.content.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onAdd={(prod) => add(prod)}
                adding={isPending && pendingProductId === p.id}
              />
            ))}
          </SimpleGrid>

          {data.totalPages > 1 && (
            <Group justify="center" mt="xl">
              <Pagination
                total={data.totalPages}
                value={page + 1}
                onChange={(v) => setPage(v - 1)}
              />
            </Group>
          )}
        </>
      )}
    </Container>
  );
}
