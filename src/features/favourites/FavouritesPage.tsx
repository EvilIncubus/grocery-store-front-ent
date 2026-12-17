import { t } from "@/i18n";
import { Button, Container, SimpleGrid, Skeleton, Text, Title } from "@mantine/core";
import { Link } from "react-router-dom";
import type { Product } from "@/types";
import { useBuyAgain, useFavourites } from "@/api/shop";
import { EmptyState } from "@/components/layout/EmptyState";
import { PageHeader } from "@/components/layout/PageHeader";
import { useAddToCart } from "@/features/cart/useAddToCart";
import { ProductCard } from "@/features/storefront/ProductCard";
import art from "@/assets/art/peaches.svg";

function Shelf({ products, testId }: { products: Product[]; testId: string }) {
  const { add, isPending, pendingProductId, lastAddedId } = useAddToCart();
  return (
    <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing={{ base: "sm", md: "lg" }}>
      {products.map((p) => (
        <ProductCard
          key={p.id}
          product={p}
          testId={testId}
          onAdd={(prod) => add(prod)}
          adding={isPending && pendingProductId === p.id}
          added={lastAddedId === p.id}
        />
      ))}
    </SimpleGrid>
  );
}

export function FavouritesPage() {
  const favourites = useFavourites();
  const again = useBuyAgain();

  return (
    <Container size="xl" py={48}>
      <PageHeader eyebrow={t("Your shelf")} title={<>{t("Favourites")}{" "}<em>{t("& again")}</em></>} subtitle={t("What you saved, and what you usually buy.")} />

      <Title order={3} mb="md">
        {t("Saved")}
      </Title>
      {favourites.isLoading ? (
        <Skeleton h={300} radius={26} />
      ) : (favourites.data ?? []).length === 0 ? (
        <EmptyState
          art={art}
          title={t("No favourites yet")}
          text={t("Tap the heart on any product and it will wait for you here.")}
          action={
            <Button component={Link} to="/" color="tangerine">
              {t("Browse the shop")}
            </Button>
          }
        />
      ) : (
        <Shelf products={favourites.data!} testId="favourite-card" />
      )}

      <Title order={3} mt={48} mb={4}>
        {t("Buy it again")}
      </Title>
      <Text c="dimmed" fz="sm" mb="md">
        {t("Your most frequent picks from past orders.")}
      </Text>
      {again.isLoading ? (
        <Skeleton h={300} radius={26} />
      ) : (again.data ?? []).length === 0 ? (
        <Text c="dimmed">{t("Once you have paid for an order, its products show up here.")}</Text>
      ) : (
        <Shelf products={again.data!} testId="again-card" />
      )}
    </Container>
  );
}
