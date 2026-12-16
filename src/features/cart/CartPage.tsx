import {
  ActionIcon,
  Alert,
  Anchor,
  Box,
  Button,
  Container,
  Divider,
  Grid,
  Group,
  Skeleton,
  Stack,
  Table,
  Text,
} from "@mantine/core";
import { IconArrowLeft, IconArrowRight, IconLock, IconMinus, IconPlus, IconTrash } from "@tabler/icons-react";
import { Link, useNavigate } from "react-router-dom";
import { useCart, useRemoveCartItem, useUpdateCartItem } from "@/api/cart";
import { formatMoney } from "@/lib/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/layout/EmptyState";
import { Thumb } from "@/components/layout/Thumb";
import basket from "@/assets/art/strawberries.svg";

export function CartPage() {
  const { data: cart, isLoading, isError } = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <Container size="xl" py={48}>
        <Skeleton h={48} w={300} mb={32} />
        <Skeleton h={320} radius={28} />
      </Container>
    );
  }

  if (isError) {
    return (
      <Container size="md" py={48}>
        <Alert color="red" radius="lg">
          Couldn&apos;t load your basket.
        </Alert>
      </Container>
    );
  }

  const items = cart?.items ?? [];

  if (items.length === 0) {
    return (
      <Container size="md">
        <EmptyState
          art={basket}
          title="Your basket is empty"
          text="The shelves are full of good things. Add a few and they will wait for you here."
          action={
            <Button component={Link} to="/" size="lg" color="tangerine">
              Start shopping
            </Button>
          }
        />
      </Container>
    );
  }

  const busy = updateItem.isPending || removeItem.isPending;
  const units = items.reduce((n, i) => n + i.quantity, 0);
  const setQty = (id: number, current: number, quantity: number) => {
    if (quantity >= 1 && quantity !== current) updateItem.mutate({ id, body: { quantity } });
  };

  return (
    <Container size="xl" py={48}>
      <PageHeader
        eyebrow="Your basket"
        title={<>Almost <em>yours</em></>}
        subtitle={`${units} ${units === 1 ? "item" : "items"} ready for checkout`}
      />

      <Grid gap="xl" align="flex-start">
        <Grid.Col span={{ base: 12, md: 8 }}>
          <Box className="surface" p={{ base: "sm", md: "lg" }}>
            <Table.ScrollContainer minWidth={560}>
              <Table verticalSpacing="md">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th w={72} />
                    <Table.Th>Product</Table.Th>
                    <Table.Th>Price</Table.Th>
                    <Table.Th>Quantity</Table.Th>
                    <Table.Th ta="right">Total</Table.Th>
                    <Table.Th w={44} />
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {items.map((item) => (
                    <Table.Tr key={item.id}>
                      <Table.Td>
                        <Link to={`/product/${item.productId}`} aria-label={item.productName}>
                          <Thumb src={item.imageUrl} alt="" />
                        </Link>
                      </Table.Td>
                      <Table.Td fw={650}>{item.productName}</Table.Td>
                      <Table.Td c="dimmed">{formatMoney(item.unitPrice)}</Table.Td>
                      <Table.Td>
                        <Group gap={2} wrap="nowrap" style={{ border: "1px solid var(--mantine-color-default-border)", borderRadius: 999, width: "fit-content", padding: 2 }}>
                          <ActionIcon
                            variant="subtle"
                            color="dark"
                            radius="xl"
                            aria-label={`One less ${item.productName}`}
                            disabled={busy || item.quantity <= 1}
                            onClick={() => setQty(item.id, item.quantity, item.quantity - 1)}
                          >
                            <IconMinus size={15} />
                          </ActionIcon>
                          <Text w={28} ta="center" fw={700} fz="sm">
                            {item.quantity}
                          </Text>
                          <ActionIcon
                            variant="subtle"
                            color="dark"
                            radius="xl"
                            aria-label={`One more ${item.productName}`}
                            disabled={busy}
                            onClick={() => setQty(item.id, item.quantity, item.quantity + 1)}
                          >
                            <IconPlus size={15} />
                          </ActionIcon>
                        </Group>
                      </Table.Td>
                      <Table.Td ta="right" className="price" fz="lg">
                        {formatMoney(item.lineTotal)}
                      </Table.Td>
                      <Table.Td>
                        <ActionIcon
                          color="red"
                          variant="subtle"
                          radius="xl"
                          aria-label={`Remove ${item.productName}`}
                          disabled={busy}
                          onClick={() => removeItem.mutate(item.id)}
                        >
                          <IconTrash size={18} />
                        </ActionIcon>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          </Box>
          <Anchor component={Link} to="/" mt="lg" display="inline-flex" style={{ alignItems: "center", gap: 6 }} fw={600}>
            <IconArrowLeft size={16} /> Keep shopping
          </Anchor>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 4 }}>
          <Box className="surface" p="xl">
            <Text fw={700} fz="lg" mb="md">
              Order summary
            </Text>
            <Stack gap={10}>
              <Group justify="space-between">
                <Text c="dimmed">Items ({units})</Text>
                <Text fw={600}>{formatMoney(cart?.total ?? 0)}</Text>
              </Group>
              <Group justify="space-between">
                <Text c="dimmed">Delivery</Text>
                <Text fw={600} c="forest.7">
                  Free
                </Text>
              </Group>
            </Stack>
            <Divider my="lg" />
            <Text className="price" fz={30} c="forest.9" data-testid="cart-total">
              Total: {formatMoney(cart?.total ?? 0)}
            </Text>
            <Button
              size="lg"
              color="tangerine"
              fullWidth
              mt="lg"
              rightSection={<IconArrowRight size={18} />}
              data-testid="checkout-button"
              disabled={items.length === 0}
              onClick={() => navigate("/checkout")}
            >
              Checkout
            </Button>
            <Group gap={6} justify="center" mt="md" c="dimmed">
              <IconLock size={14} />
              <Text fz="xs">Simulated payment, no real charge</Text>
            </Group>
          </Box>
        </Grid.Col>
      </Grid>
    </Container>
  );
}
