import {
  Alert,
  Anchor,
  Button,
  Card,
  Center,
  Container,
  Divider,
  Grid,
  Group,
  Loader,
  Stack,
  Table,
  Text,
  Title,
} from "@mantine/core";
import { IconArrowLeft } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import { Link, useParams } from "react-router-dom";
import { useAddresses } from "@/api/addresses";
import { useCancelOrder, useOrder } from "@/api/orders";
import { canCancelOrder, OrderStatusBadge } from "@/components/OrderStatusBadge";
import { formatDate, formatMoney } from "@/lib/format";

export function OrderDetailPage() {
  const { id } = useParams();
  const orderId = Number(id);
  const { data: order, isLoading, isError } = useOrder(orderId);
  const { data: addresses } = useAddresses();
  const cancelOrder = useCancelOrder();

  if (isLoading) {
    return (
      <Center py="xl">
        <Loader />
      </Center>
    );
  }

  if (isError || !order) {
    return (
      <Container size="md" py="md">
        <Alert color="red">Order not found.</Alert>
        <Anchor component={Link} to="/orders" mt="md">
          Back to orders
        </Anchor>
      </Container>
    );
  }

  const address = addresses?.find((a) => a.id === order.addressId);

  const handleCancel = () => {
    cancelOrder.mutate(order.id, {
      onSuccess: () => notifications.show({ color: "green", message: "Order cancelled" }),
      onError: (e) => {
        const status = (e as { response?: { status?: number } })?.response?.status;
        notifications.show({
          color: "red",
          message: status === 409 ? "This order can no longer be cancelled." : "Couldn't cancel order",
        });
      },
    });
  };

  return (
    <Container size="lg" py="md">
      <Anchor
        component={Link}
        to="/orders"
        mb="md"
        style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
      >
        <IconArrowLeft size={16} /> Back to orders
      </Anchor>

      <Group justify="space-between" align="center" mt="xs" mb="md">
        <Title order={2}>Order #{order.id}</Title>
        <OrderStatusBadge status={order.status} />
      </Group>

      <Grid gap="lg">
        <Grid.Col span={{ base: 12, md: 8 }}>
          <Card withBorder radius="md" padding="lg">
            <Title order={4} mb="sm">
              Items
            </Title>
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Product</Table.Th>
                  <Table.Th>Unit price</Table.Th>
                  <Table.Th>Qty</Table.Th>
                  <Table.Th ta="right">Line total</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {order.items.map((item) => (
                  <Table.Tr key={item.productId}>
                    <Table.Td>{item.productName}</Table.Td>
                    <Table.Td>{formatMoney(item.unitPrice)}</Table.Td>
                    <Table.Td>{item.quantity}</Table.Td>
                    <Table.Td ta="right">{formatMoney(item.lineTotal)}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
            <Divider my="sm" />
            <Group justify="space-between">
              <Text fw={700}>Total</Text>
              <Text fw={700}>{formatMoney(order.totalPrice)}</Text>
            </Group>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 4 }}>
          <Stack>
            <Card withBorder radius="md" padding="lg">
              <Title order={5} mb="xs">
                Delivery address
              </Title>
              {address ? (
                <Text size="sm">
                  {address.street} {address.houseNumber}
                  {address.apartment ? `, apt ${address.apartment}` : ""}
                  <br />
                  {address.city}, {address.postalCode}
                </Text>
              ) : (
                <Text size="sm" c="dimmed">
                  Address #{order.addressId}
                </Text>
              )}
            </Card>

            <Card withBorder radius="md" padding="lg">
              <Title order={5} mb="xs">
                Details
              </Title>
              <Text size="sm">Placed: {formatDate(order.createdAt)}</Text>
              <Text size="sm">Updated: {formatDate(order.updatedAt)}</Text>

              <Stack gap="xs" mt="md">
                {order.status === "PENDING_PAYMENT" && (
                  <Button component={Link} to={`/pay/${order.id}`} fullWidth>
                    Pay now
                  </Button>
                )}
                {canCancelOrder(order.status) && (
                  <Button
                    variant="light"
                    color="red"
                    fullWidth
                    loading={cancelOrder.isPending}
                    onClick={handleCancel}
                  >
                    Cancel order
                  </Button>
                )}
              </Stack>
            </Card>
          </Stack>
        </Grid.Col>
      </Grid>
    </Container>
  );
}
