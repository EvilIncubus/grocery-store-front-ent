import { resolveAssetUrl } from "@/lib/assets";
import { useState } from "react";
import {
  Alert,
  Anchor,
  Badge,
  Button,
  Center,
  Container,
  Divider,
  Grid,
  Group,
  Image,
  Loader,
  NumberInput,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { IconArrowLeft, IconShoppingCartPlus } from "@tabler/icons-react";
import { Link, useParams } from "react-router-dom";
import { useProduct } from "@/api/catalog";
import { useAddToCart } from "@/features/cart/useAddToCart";
import { formatMoney } from "@/lib/format";

export function ProductDetailPage() {
  const { id } = useParams();
  const productId = Number(id);
  const { data: product, isLoading, isError } = useProduct(productId);
  const [qty, setQty] = useState(1);
  const { add, isPending } = useAddToCart();

  if (isLoading) {
    return (
      <Center py="xl">
        <Loader />
      </Center>
    );
  }

  if (isError || !product) {
    return (
      <Container size="md" py="md">
        <Alert color="red">Product not found.</Alert>
        <Anchor component={Link} to="/" mt="md">
          Back to storefront
        </Anchor>
      </Container>
    );
  }

  const inactive = product.status === "INACTIVE";
  const outOfStock = product.availableQuantity <= 0;
  const unbuyable = inactive || outOfStock;

  const handleAdd = () => add(product, qty);

  return (
    <Container size="lg" py="md">
      <Anchor component={Link} to="/" mb="md" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
        <IconArrowLeft size={16} /> Back to storefront
      </Anchor>

      <Grid gap="xl">
        <Grid.Col span={{ base: 12, sm: 5 }}>
          <Image
            src={resolveAssetUrl(product.imageUrl)}
            radius="md"
            alt={product.name}
            fallbackSrc="https://placehold.co/600x400?text=No+image"
          />
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 7 }}>
          <Stack gap="sm">
            <Group justify="space-between" align="flex-start">
              <Title order={2}>{product.name}</Title>
              {inactive && (
                <Badge color="gray" variant="light" size="lg">
                  Inactive
                </Badge>
              )}
            </Group>

            <Text size="xl" fw={700}>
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

            <Text>{product.description}</Text>

            <Divider />

            <Group gap="xl">
              <div>
                <Text size="xs" c="dimmed">
                  Type
                </Text>
                <Text>{product.productType.name}</Text>
              </div>
              <div>
                <Text size="xs" c="dimmed">
                  Vendor
                </Text>
                <Text>{product.vendor.name}</Text>
              </div>
            </Group>

            <Divider />

            <Group align="flex-end">
              <NumberInput
                label="Quantity"
                min={1}
                max={outOfStock ? 1 : product.availableQuantity}
                value={qty}
                onChange={(v) => setQty(Math.max(1, Number(v) || 1))}
                w={120}
                disabled={unbuyable}
              />
              <Button
                leftSection={<IconShoppingCartPlus size={18} />}
                disabled={unbuyable}
                loading={isPending}
                onClick={handleAdd}
              >
                {outOfStock ? "Unavailable" : "Add to cart"}
              </Button>
            </Group>
            {inactive && (
              <Text size="sm" c="dimmed">
                This product is currently unavailable for purchase.
              </Text>
            )}
          </Stack>
        </Grid.Col>
      </Grid>
    </Container>
  );
}
