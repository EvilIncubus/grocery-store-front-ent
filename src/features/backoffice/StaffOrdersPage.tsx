import { useState } from "react";
import {
  ActionIcon,
  Alert,
  Card,
  Center,
  Container,
  Divider,
  Drawer,
  Group,
  Loader,
  Menu,
  Pagination,
  Select,
  Stack,
  Table,
  Text,
  Title,
} from "@mantine/core";
import { IconChevronRight, IconDots } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import type { OrderStatus } from "@/types";
import { useAllOrders, useCancelOrder, useOrder, useUpdateOrderStatus } from "@/api/orders";
import {
  canCancelOrder,
  nextStatuses,
  ORDER_STATUSES,
  OrderStatusBadge,
} from "@/components/OrderStatusBadge";
import { formatDate, formatMoney } from "@/lib/format";

function OrderDetailDrawer({ orderId, onClose }: { orderId: number | null; onClose: () => void }) {
  const { data: order, isLoading } = useOrder(orderId ?? NaN);
  return (
    <Drawer opened={orderId !== null} onClose={onClose} position="right" title="Order detail" size="md">
      {isLoading && (
        <Center py="xl">
          <Loader />
        </Center>
      )}
      {order && (
        <Stack>
          <Group justify="space-between">
            <Title order={4}>Order #{order.id}</Title>
            <OrderStatusBadge status={order.status} />
          </Group>
          <Text size="sm" c="dimmed">
            Placed {formatDate(order.createdAt)} · Address #{order.addressId}
          </Text>
          <Divider />
          <Table>
            <Table.Tbody>
              {order.items.map((it) => (
                <Table.Tr key={it.productId}>
                  <Table.Td>
                    {it.productName} × {it.quantity}
                  </Table.Td>
                  <Table.Td ta="right">{formatMoney(it.lineTotal)}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
          <Divider />
          <Group justify="space-between">
            <Text fw={700}>Total</Text>
            <Text fw={700}>{formatMoney(order.totalPrice)}</Text>
          </Group>
        </Stack>
      )}
    </Drawer>
  );
}

export function StaffOrdersPage() {
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState<OrderStatus | null>(null);
  const [detailId, setDetailId] = useState<number | null>(null);
  const { data, isLoading, isError } = useAllOrders(status, page);
  const updateStatus = useUpdateOrderStatus();
  const cancelOrder = useCancelOrder();

  const advance = (id: number, next: OrderStatus) =>
    updateStatus.mutate(
      { id, status: next },
      {
        onSuccess: () => notifications.show({ color: "green", message: `Order #${id} → ${next}` }),
        onError: () => notifications.show({ color: "red", message: "Couldn't update status" }),
      },
    );

  const cancel = (id: number) =>
    cancelOrder.mutate(id, {
      onSuccess: () => notifications.show({ color: "green", message: `Order #${id} cancelled` }),
      onError: (e) => {
        const s = (e as { response?: { status?: number } })?.response?.status;
        notifications.show({
          color: "red",
          message: s === 409 ? "This order can't be cancelled." : "Couldn't cancel order",
        });
      },
    });

  const rows = data?.content ?? [];

  return (
    <Container size="xl" py="md">
      <Group justify="space-between" mb="md">
        <Title order={2}>Orders</Title>
        <Select
          placeholder="All statuses"
          clearable
          w={220}
          data={ORDER_STATUSES.map((s) => ({ value: s, label: s.replace("_", " ") }))}
          value={status}
          onChange={(v) => {
            setStatus((v as OrderStatus) ?? null);
            setPage(0);
          }}
        />
      </Group>

      <Card withBorder radius="md" padding="lg">
        {isLoading && (
          <Center py="xl">
            <Loader />
          </Center>
        )}
        {isError && <Alert color="red">Couldn't load orders.</Alert>}

        {!isLoading && !isError && (
          <Table verticalSpacing="sm" highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Order</Table.Th>
                <Table.Th>Date</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th ta="right">Total</Table.Th>
                <Table.Th style={{ width: 60 }} />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {rows.length === 0 && (
                <Table.Tr>
                  <Table.Td colSpan={5}>
                    <Text c="dimmed" ta="center" py="md" size="sm">
                      No orders{status ? ` in ${status}` : ""}.
                    </Text>
                  </Table.Td>
                </Table.Tr>
              )}
              {rows.map((o) => {
                const transitions = nextStatuses(o.status);
                const cancelable = canCancelOrder(o.status);
                return (
                  <Table.Tr key={o.id}>
                    <Table.Td>#{o.id}</Table.Td>
                    <Table.Td>{formatDate(o.createdAt)}</Table.Td>
                    <Table.Td>
                      <OrderStatusBadge status={o.status} />
                    </Table.Td>
                    <Table.Td ta="right">{formatMoney(o.totalPrice)}</Table.Td>
                    <Table.Td>
                      <Group gap={4} justify="flex-end" wrap="nowrap">
                        <ActionIcon
                          variant="subtle"
                          aria-label="View order"
                          onClick={() => setDetailId(o.id)}
                        >
                          <IconChevronRight size={18} />
                        </ActionIcon>
                        <Menu shadow="md" position="bottom-end" withinPortal>
                          <Menu.Target>
                            <ActionIcon
                              variant="subtle"
                              aria-label="Order actions"
                              disabled={transitions.length === 0 && !cancelable}
                            >
                              <IconDots size={18} />
                            </ActionIcon>
                          </Menu.Target>
                          <Menu.Dropdown>
                            {transitions.map((t) => (
                              <Menu.Item key={t} onClick={() => advance(o.id, t)}>
                                Advance to {t.replace("_", " ")}
                              </Menu.Item>
                            ))}
                            {transitions.length > 0 && cancelable && <Menu.Divider />}
                            {cancelable && (
                              <Menu.Item color="red" onClick={() => cancel(o.id)}>
                                Cancel order
                              </Menu.Item>
                            )}
                          </Menu.Dropdown>
                        </Menu>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                );
              })}
            </Table.Tbody>
          </Table>
        )}

        {data && data.totalPages > 1 && (
          <Group justify="center" mt="md">
            <Pagination total={data.totalPages} value={page + 1} onChange={(v) => setPage(v - 1)} />
          </Group>
        )}
      </Card>

      <OrderDetailDrawer orderId={detailId} onClose={() => setDetailId(null)} />
    </Container>
  );
}
