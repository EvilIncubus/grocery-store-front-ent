import { t, tr } from "@/i18n";
import { useState } from "react";
import { ExportButton } from "@/components/ExportButton";
import { downloadCsv } from "@/lib/csv";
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
import type { OrderStatus, Order } from "@/types";
import { useAllOrders, useCancelOrder, useOrder, useUpdateOrderStatus, fetchOrders } from "@/api/orders";
import {
  canCancelOrder,
  nextStatuses,
  ORDER_STATUSES,
  OrderStatusBadge, statusLabel,
} from "@/components/OrderStatusBadge";
import { formatDate, formatMoney } from "@/lib/format";

function OrderDetailDrawer({ orderId, onClose }: { orderId: number | null; onClose: () => void }) {
  const { data: order, isLoading } = useOrder(orderId ?? NaN);
  return (
    <Drawer opened={orderId !== null} onClose={onClose} position="right" title={t("Order detail")} size="md">
      {isLoading && (
        <Center py="xl">
          <Loader />
        </Center>
      )}
      {order && (
        <Stack>
          <Group justify="space-between">
            <Title order={4}>{t("Order #{0}", order.id)}</Title>
            <OrderStatusBadge status={order.status} />
          </Group>
          <Text size="sm" c="dimmed">
            {t("Placed {0} · Address #{1}", formatDate(order.createdAt), order.addressId)}
          </Text>
          <Divider />
          <Table>
            <Table.Tbody>
              {order.items.map((it, i) => (
                <Table.Tr key={`${it.productId}-${i}`}>
                  <Table.Td>
                    {tr(it.productName)} × {it.quantity}
                    {it.regularPrice != null && t(" (rescue deal)")}
                  </Table.Td>
                  <Table.Td ta="right">{formatMoney(it.lineTotal)}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
          <Divider />
          <Group justify="space-between">
            <Text fw={700}>{t("Total")}</Text>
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
        onSuccess: () => notifications.show({ color: "green", message: t("Order #{0} → {1}", id, statusLabel(next)) }),
        onError: () => notifications.show({ color: "red", message: t("Couldn't update status") }),
      },
    );

  const cancel = (id: number) =>
    cancelOrder.mutate(id, {
      onSuccess: () => notifications.show({ color: "green", message: t("Order #{0} cancelled", id) }),
      onError: (e) => {
        const s = (e as { response?: { status?: number } })?.response?.status;
        notifications.show({
          color: "red",
          message: s === 409 ? t("This order can't be cancelled.") : t("Couldn't cancel order"),
        });
      },
    });

  const rows = data?.content ?? [];
  const [exporting, setExporting] = useState(false);

  // every order matching the filter, not just the page on screen
  const exportOrders = async () => {
    setExporting(true);
    try {
      const all: Order[] = [];
      for (let p = 0, pages = 1; p < pages && p < 50; p++) {
        const res = await fetchOrders(status, p, 100);
        all.push(...res.content);
        pages = res.totalPages;
      }
      downloadCsv(
        "orders",
        [t("Order"), t("Placed"), t("Customer"), t("Status"), t("Items"), t("Discount"), t("Delivery fee"), t("Total")],
        all.map((o) => [
          o.id,
          o.createdAt.slice(0, 10),
          o.customerName,
          o.status,
          o.items.reduce((n, i) => n + i.quantity, 0),
          o.discount,
          o.deliveryFee,
          o.totalPrice,
        ]),
      );
    } catch {
      notifications.show({ color: "red", message: t("Couldn't export the orders") });
    } finally {
      setExporting(false);
    }
  };

  return (
    <Container size="xl" py="md">
      <Group justify="space-between" mb="md">
        <Title order={2}>{t("Orders")}</Title>
        <Group gap="sm">
        <ExportButton loading={exporting} onClick={exportOrders} />
        <Select
          placeholder={t("All statuses")}
          clearable
          w={220}
          data={ORDER_STATUSES.map((s) => ({ value: s, label: statusLabel(s) }))}
          value={status}
          onChange={(v) => {
            setStatus((v as OrderStatus) ?? null);
            setPage(0);
          }}
        />
        </Group>
      </Group>

      <Card withBorder padding="lg">
        {isLoading && (
          <Center py="xl">
            <Loader />
          </Center>
        )}
        {isError && <Alert color="red">{t("Couldn't load orders.")}</Alert>}

        {!isLoading && !isError && (
          <Table verticalSpacing="sm" highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>{t("Order")}</Table.Th>
                <Table.Th>{t("Date")}</Table.Th>
                <Table.Th>{t("Status")}</Table.Th>
                <Table.Th ta="right">{t("Total")}</Table.Th>
                <Table.Th style={{ width: 60 }} />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {rows.length === 0 && (
                <Table.Tr>
                  <Table.Td colSpan={5}>
                    <Text c="dimmed" ta="center" py="md" size="sm">
                      {t("No orders")}{status ? t(" in {0}", status) : ""}.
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
                          aria-label={t("View order")}
                          onClick={() => setDetailId(o.id)}
                        >
                          <IconChevronRight size={18} />
                        </ActionIcon>
                        <Menu shadow="md" position="bottom-end" withinPortal>
                          <Menu.Target>
                            <ActionIcon
                              variant="subtle"
                              aria-label={t("Order actions")}
                              disabled={transitions.length === 0 && !cancelable}
                            >
                              <IconDots size={18} />
                            </ActionIcon>
                          </Menu.Target>
                          <Menu.Dropdown>
                            {transitions.map((next) => (
                              <Menu.Item key={next} onClick={() => advance(o.id, next)}>
                                {t("Advance to {0}", statusLabel(next))}
                              </Menu.Item>
                            ))}
                            {transitions.length > 0 && cancelable && <Menu.Divider />}
                            {cancelable && (
                              <Menu.Item color="red" onClick={() => cancel(o.id)}>
                                {t("Cancel order")}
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
