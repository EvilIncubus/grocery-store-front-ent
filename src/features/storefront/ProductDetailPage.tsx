import { t, tr } from "@/i18n";
import { useState } from "react";
import {
  ActionIcon,
  Alert,
  Anchor,
  Box,
  Button,
  Container,
  Grid,
  Group,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { IconChevronRight, IconFlame, IconMinus, IconPlus, IconShoppingBag, IconTruckDelivery } from "@tabler/icons-react";
import type { Product } from "@/types";
import { Link, useParams } from "react-router-dom";
import { useProduct, useProducts } from "@/api/catalog";
import { useAddToCart } from "@/features/cart/useAddToCart";
import { formatMoney } from "@/lib/format";
import { LOW_STOCK, ProductCard, StockFlag, useByLabel } from "./ProductCard";
import { ProductImage } from "./ProductImage";
import { ReviewsSection } from "./ReviewsSection";
import { FavouriteButton } from "@/components/FavouriteButton";
import { Stars } from "@/components/Stars";
import classes from "./ProductDetail.module.css";

function Related({ productId, typeId, typeName }: { productId: number; typeId: number; typeName: string }) {
  const { data } = useProducts({ productTypeId: typeId }, 0, 5);
  const { add, isPending, pendingProductId, lastAddedId } = useAddToCart();
  const others = (data?.content ?? []).filter((p) => p.id !== productId).slice(0, 4);
  if (others.length === 0) return null;
  return (
    <Box mt={96}>
      <span className="eyebrow">{t("More {0}", tr(typeName).toLowerCase())}</span>
      <Title order={2} mt={6} mb="xl">
        {t("You might")}{" "}<em>{t("also like")}</em>
      </Title>
      <SimpleGrid cols={{ base: 2, md: 4 }} spacing="lg">
        {others.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            onAdd={(prod) => add(prod)}
            adding={isPending && pendingProductId === p.id}
            added={lastAddedId === p.id}
          />
        ))}
      </SimpleGrid>
    </Box>
  );
}

/** What a quantity costs: deal units first, then the regular price (the same rule as the basket). */
function basketPrice(product: Product, qty: number): number {
  const atDeal = product.deal ? Math.min(product.deal.quantity, qty) : 0;
  return atDeal * (product.deal?.price ?? 0) + (qty - atDeal) * product.price;
}

export function ProductDetailPage() {
  const { id } = useParams();
  const productId = Number(id);
  const { data: product, isLoading, isError } = useProduct(productId);
  const [qty, setQty] = useState(1);
  const { add, isPending, lastAddedId } = useAddToCart();

  if (isLoading) {
    return (
      <Container size="xl" py={48}>
        <Grid gap={56}>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Skeleton radius={40} style={{ aspectRatio: "1 / 1" }} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Skeleton h={14} w="30%" mt="xl" />
            <Skeleton h={48} w="80%" mt="lg" />
            <Skeleton h={16} w="90%" mt="xl" />
            <Skeleton h={16} w="70%" mt="sm" />
            <Skeleton h={52} w="60%" mt={40} radius="xl" />
          </Grid.Col>
        </Grid>
      </Container>
    );
  }

  if (isError || !product) {
    return (
      <Container size="sm" py={80}>
        <Alert color="red" radius="lg" title={t("Product not found")}>
          {t("It may have been removed from the shelves.")}
        </Alert>
        <Anchor component={Link} to="/" mt="md" display="inline-block">
          {t("Back to the shop")}
        </Anchor>
      </Container>
    );
  }

  const inactive = product.status === "INACTIVE";
  const outOfStock = product.availableQuantity <= 0;
  const unbuyable = inactive || outOfStock;
  const max = Math.max(1, product.availableQuantity);
  const justAdded = lastAddedId === product.id;

  return (
    <Container size="xl" py={40}>
      <Group gap={6} className={classes.crumbs} mb={28}>
        <Link to="/">{t("Shop")}</Link>
        <IconChevronRight size={14} />
        <Link to={`/?type=${product.productType.id}`} state={{ scrollToCatalog: true }}>
          {tr(product.productType.name)}
        </Link>
        <IconChevronRight size={14} />
        <Text span fz="sm" c="var(--mantine-color-text)" fw={600}>
          {tr(product.name)}
        </Text>
      </Group>

      <Grid gap={{ base: 32, md: 64 }} align="center">
        <Grid.Col span={{ base: 12, md: 6 }}>
          <div className={`${classes.stage} rise`}>
            <span className={classes.flag}>
              <StockFlag product={product} size="lg" />
            </span>
            <ProductImage src={product.imageUrl} alt={tr(product.name)} />
            <span style={{ position: "absolute", top: 16, right: 16, zIndex: 2 }}>
              <FavouriteButton productId={product.id} name={tr(product.name)} size={48} />
            </span>
          </div>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 6 }}>
          <Stack gap="lg" className="rise" style={{ animationDelay: "80ms" }}>
            <span className="eyebrow">{tr(product.vendor.name)}</span>
            <Stars rating={product.rating} count={product.reviewCount} size="sm" />
            <Title order={1} fz={{ base: 40, md: 56 }} mt={-8}>
              {tr(product.name)}
            </Title>
            <Text fz="lg" c="dimmed" lh={1.65} maw={520}>
              {tr(product.description)}
            </Text>

            {product.deal && !unbuyable && (
              <Alert color="tangerine" variant="light" radius="lg" icon={<IconFlame size={18} />} title={t("Rescue deal: {0}% off", product.deal.percent)}>
                {t(
                  product.deal.quantity === 1
                    ? "{0} unit is best used by {1}, so it costs {2} instead of {3}. Any more come at the regular price."
                    : "{0} units are best used by {1}, so they cost {2} instead of {3}. Any more come at the regular price.",
                  product.deal.quantity,
                  useByLabel(product.deal.until),
                  formatMoney(product.deal.price),
                  formatMoney(product.price),
                )}
              </Alert>
            )}

            <Group align="baseline" gap="sm">
              <Text className="price" fz={44} c={product.deal ? "tangerine.8" : "var(--brand-text)"} lh={1}>
                {formatMoney(product.deal ? product.deal.price : product.price)}
              </Text>
              {product.deal && (
                <Text component="s" fz="lg" c="dimmed">
                  {formatMoney(product.price)}
                </Text>
              )}
              {!unbuyable && product.availableQuantity <= LOW_STOCK && (
                <Text fz="sm" c="berry.7" fw={700}>
                  {t("Hurry, only {0} left", product.availableQuantity)}
                </Text>
              )}
            </Group>

            <Group gap="sm" mt="xs">
              <div className={classes.stepper}>
                <ActionIcon
                  variant="subtle"
                  color="ink"
                  radius="xl"
                  size={40}
                  aria-label={t("Fewer")}
                  disabled={unbuyable || qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  <IconMinus size={18} />
                </ActionIcon>
                <span className={classes.qty} aria-live="polite">
                  {qty}
                </span>
                <ActionIcon
                  variant="subtle"
                  color="ink"
                  radius="xl"
                  size={40}
                  aria-label={t("More")}
                  disabled={unbuyable || qty >= max}
                  onClick={() => setQty((q) => Math.min(max, q + 1))}
                >
                  <IconPlus size={18} />
                </ActionIcon>
              </div>
              <Button
                size="xl"
                h={52}
                color={justAdded ? "forest" : "tangerine"}
                leftSection={<IconShoppingBag size={20} />}
                disabled={unbuyable}
                loading={isPending}
                onClick={() => add(product, qty)}
                style={{ flex: 1, maxWidth: 320 }}
              >
                {unbuyable ? t("Unavailable") : justAdded ? t("Added to basket") : t("Add · {0}", formatMoney(basketPrice(product, qty)))}
              </Button>
            </Group>
            {inactive && (
              <Text size="sm" c="dimmed">
                {t("This product is currently unavailable for purchase.")}
              </Text>
            )}

            <div className={classes.facts}>
              <div className={classes.fact}>
                <div className={classes.factLabel}>{t("Type")}</div>
                <Text fw={600}>{tr(product.productType.name)}</Text>
              </div>
              <div className={classes.fact}>
                <div className={classes.factLabel}>{t("Producer")}</div>
                <Text fw={600}>{tr(product.vendor.name)}</Text>
              </div>
              <div className={classes.fact}>
                <div className={classes.factLabel}>{t("In stock")}</div>
                <Text fw={600} c={outOfStock ? "red.7" : undefined}>
                  {outOfStock ? t("None") : product.availableQuantity}
                </Text>
              </div>
            </div>

            <Group gap="xs" c="dimmed">
              <IconTruckDelivery size={18} />
              <Text fz="sm">{t("Delivered to your door. Payment is simulated in this demo shop.")}</Text>
            </Group>
          </Stack>
        </Grid.Col>
      </Grid>

      <ReviewsSection productId={product.id} />

      <Related productId={product.id} typeId={product.productType.id} typeName={product.productType.name} />
    </Container>
  );
}
