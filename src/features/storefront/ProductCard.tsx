import { resolveAssetUrl } from "@/lib/assets";
import { Badge, Button, Card, Group, Image, Stack, Text } from "@mantine/core";
import { IconShoppingCartPlus } from "@tabler/icons-react";
import { Link } from "react-router-dom";
import type { Product } from "@/types";
import { formatMoney } from "@/lib/format";

interface Props {
  product: Product;
  onAdd?: (product: Product) => void;
  adding?: boolean;
}

/** Storefront catalog card. Inactive or out-of-stock products can't be added. */
export function ProductCard({ product, onAdd, adding }: Props) {
  const inactive = product.status === "INACTIVE";
  const outOfStock = product.availableQuantity <= 0;
  const unbuyable = inactive || outOfStock;

  return (
    <Card
      data-testid="product-card"
      data-product-id={product.id}
      withBorder
      padding="md"
      radius="md"
      opacity={inactive ? 0.55 : 1}
      style={{ display: "flex", flexDirection: "column", height: "100%" }}
    >
      <Card.Section>
        <Image
          src={resolveAssetUrl(product.imageUrl)}
          height={160}
          alt={product.name}
          fallbackSrc="https://placehold.co/400x240?text=No+image"
        />
      </Card.Section>

      <Stack gap={6} mt="sm" style={{ flexGrow: 1 }}>
        <Group justify="space-between" wrap="nowrap" align="flex-start">
          <Text
            fw={600}
            lineClamp={2}
            component={Link}
            to={`/product/${product.id}`}
            c="inherit"
            td="none"
          >
            {product.name}
          </Text>
          {inactive && (
            <Badge color="gray" variant="light">
              Inactive
            </Badge>
          )}
        </Group>

        <Text size="xs" c="dimmed" lineClamp={2}>
          {product.description}
        </Text>

        <Text size="xs" c="dimmed">
          {product.productType.name} · {product.vendor.name}
        </Text>
      </Stack>

      <Group justify="space-between" mt="md" align="center">
        <Text fw={700} size="lg">
          {formatMoney(product.price)}
        </Text>
        {outOfStock ? (
          <Badge color="red" variant="light">
            Out of stock
          </Badge>
        ) : (
          <Badge color="green" variant="light">
            {product.availableQuantity} in stock
          </Badge>
        )}
      </Group>

      {onAdd && (
        <Button
          mt="sm"
          fullWidth
          leftSection={<IconShoppingCartPlus size={18} />}
          data-testid="add-to-cart"
          disabled={unbuyable}
          loading={adding}
          onClick={() => onAdd(product)}
        >
          {outOfStock ? "Unavailable" : "Add to cart"}
        </Button>
      )}
    </Card>
  );
}
