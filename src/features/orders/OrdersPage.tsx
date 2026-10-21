import { useState } from "react";
import {
  Alert,
  Anchor,
  Button,
  Card,
  Center,
  Container,
  Group,
  Loader,
  Pagination,
  Stack,
  Table,
  Text,
  Title,
} from "@mantine/core";
import { Link } from "react-router-dom";
import { useMyOrders } from "@/api/orders";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { formatDate, formatMoney } from "@/lib/format";

export function OrdersPage() {
  const [page, setPage] = useState(0);
  const { data, isLoading, isError } = useMyOrders(page);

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
        <Alert color="red">Couldn't load your orders.</Alert>
      </Container>
    );
  }

  const orders = data?.content ?? [];

  if (orders.length === 0) {
    return (
      <Container size="md" py="xl">
        <Center>
          <Stack align="center" gap="sm">
            <Title order={3}>No orders yet</Title>
            <Text c="dimmed">Your placed orders will appear here.</Text>
            <Button component={Link} to="/">
              Start shopping
            </Button>
          </Stack>
        </Center>
      </Container>
    );
  }

  return (
    <Container size="lg" py="md">
      <Title order={2} mb="md">
        My orders
      </Title>

      <Card withBorder radius="md" padding="lg">
        <Table verticalSpacing="sm" highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Order</Table.Th>
              <Table.Th>Date</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Total</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {orders.map((o) => (
              <Table.Tr key={o.id}>
                <Table.Td>
                  <Anchor component={Link} to={`/orders/${o.id}`}>
                    #{o.id}
                  </Anchor>
                </Table.Td>
                <Table.Td>{formatDate(o.createdAt)}</Table.Td>
                <Table.Td>
                  <OrderStatusBadge status={o.status} />
                </Table.Td>
                <Table.Td>{formatMoney(o.totalPrice)}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>

        {data && data.totalPages > 1 && (
          <Group justify="center" mt="md">
            <Pagination total={data.totalPages} value={page + 1} onChange={(v) => setPage(v - 1)} />
          </Group>
        )}
      </Card>
    </Container>
  );
}
