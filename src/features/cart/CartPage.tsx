import {
  ActionIcon,
  Alert,
  Button,
  Card,
  Center,
  Container,
  Divider,
  Group,
  Loader,
  NumberInput,
  Stack,
  Table,
  Text,
  Title,
} from "@mantine/core";
import { IconShoppingCart, IconTrash } from "@tabler/icons-react";
import { Link, useNavigate } from "react-router-dom";
import { useCart, useRemoveCartItem, useUpdateCartItem } from "@/api/cart";
import { formatMoney } from "@/lib/format";

export function CartPage() {
  const { data: cart, isLoading, isError } = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <Center py="xl">
        <Loader />
      </Center>
    );
  }

  if (isError) {
    return (
      <Container size="md" py="md">
        <Alert color="red">Couldn't load your cart.</Alert>
      </Container>
    );
  }

  const items = cart?.items ?? [];

  if (items.length === 0) {
    return (
      <Container size="md" py="xl">
        <Center>
          <Stack align="center" gap="sm">
            <IconShoppingCart size={48} opacity={0.4} />
            <Title order={3}>Your cart is empty</Title>
            <Text c="dimmed">Browse the storefront to add some groceries.</Text>
            <Button component={Link} to="/">
              Start shopping
            </Button>
          </Stack>
        </Center>
      </Container>
    );
  }

  const busy = updateItem.isPending || removeItem.isPending;

  return (
    <Container size="lg" py="md">
      <Title order={2} mb="md">
        Your cart
      </Title>

      <Card withBorder radius="md" padding="lg">
        <Table verticalSpacing="sm" highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Product</Table.Th>
              <Table.Th>Unit price</Table.Th>
              <Table.Th>Quantity</Table.Th>
              <Table.Th>Line total</Table.Th>
              <Table.Th />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {items.map((item) => (
              <Table.Tr key={item.id}>
                <Table.Td>{item.productName}</Table.Td>
                <Table.Td>{formatMoney(item.unitPrice)}</Table.Td>
                <Table.Td>
                  <NumberInput
                    w={90}
                    min={1}
                    value={item.quantity}
                    disabled={busy}
                    onChange={(v) => {
                      const quantity = Math.max(1, Number(v) || 1);
                      if (quantity !== item.quantity) {
                        updateItem.mutate({ id: item.id, body: { quantity } });
                      }
                    }}
                  />
                </Table.Td>
                <Table.Td>{formatMoney(item.lineTotal)}</Table.Td>
                <Table.Td>
                  <ActionIcon
                    color="red"
                    variant="subtle"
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

        <Divider my="md" />

        <Group justify="space-between" align="center">
          <Button component={Link} to="/" variant="subtle">
            Continue shopping
          </Button>
          <Group gap="xl">
            <Text fw={700} size="lg" data-testid="cart-total">
              Total: {formatMoney(cart?.total ?? 0)}
            </Text>
            <Button
              size="md"
              data-testid="checkout-button"
              disabled={items.length === 0}
              onClick={() => navigate("/checkout")}
            >
              Checkout
            </Button>
          </Group>
        </Group>
      </Card>
    </Container>
  );
}
