import { t, plural, tr } from "@/i18n";
import { useState } from "react";
import { Badge, Box, Button, Checkbox, Container, Group, Loader, Progress, Stack, Text, UnstyledButton } from "@mantine/core";
import { IconChevronDown, IconChevronUp, IconClock } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import type { Order, OrderStatus } from "@/types";
import { useAllOrders, useUpdateOrderStatus } from "@/api/orders";
import { apiMessage } from "@/api/shop";
import { PageHeader } from "@/components/layout/PageHeader";
import { Thumb } from "@/components/layout/Thumb";
import { formatDate, formatMoney } from "@/lib/format";
import classes from "./PickingBoard.module.css";

const COLUMNS: { status: OrderStatus; title: string; action?: string; next?: OrderStatus }[] = [
  { status: "CONFIRMED", title: t("To pick"), action: t("Start packing"), next: "PROCESSING" },
  { status: "PROCESSING", title: t("Packing"), action: t("Send out"), next: "SHIPPED" },
  { status: "SHIPPED", title: t("On the way"), action: t("Mark delivered"), next: "DELIVERED" },
  { status: "DELIVERED", title: t("Delivered") },
];

const slotKey = (o: Order) => `${o.deliveryDate ?? "9999"} ${o.deliverySlot ?? ""} ${String(o.id).padStart(9, "0")}`;

function OrderCard({
  order,
  action,
  onAdvance,
  picked,
  togglePicked,
}: {
  order: Order;
  action?: string;
  onAdvance: () => void;
  picked: Set<string>;
  togglePicked: (key: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const units = order.items.reduce((n, i) => n + i.quantity, 0);
  const lines = order.items.map((item, i) => ({ item, key: `${order.id}:${i}` }));
  const done = lines.filter((l) => picked.has(l.key)).length;
  const picking = order.status === "PROCESSING";

  return (
    <div
      className={classes.card}
      draggable={!!action}
      data-testid="pick-card"
      data-order-id={order.id}
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", String(order.id));
        e.dataTransfer.effectAllowed = "move";
      }}
    >
      <Group justify="space-between" wrap="nowrap">
        <Text fw={700}>#{order.id}</Text>
        <Text fw={650} fz="sm">
          {formatMoney(order.totalPrice)}
        </Text>
      </Group>
      <Text fz="sm" lineClamp={1}>
        {order.customerName}
      </Text>
      {order.deliveryDate && order.deliverySlot && (
        <Group gap={4} mt={4} c="dimmed">
          <IconClock size={13} />
          <Text fz="xs">
            {formatDate(order.deliveryDate)} · {order.deliverySlot.replace("-", "–")}
          </Text>
        </Group>
      )}
      {picking && <Progress mt={8} size="sm" value={(100 * done) / Math.max(1, lines.length)} />}
      <UnstyledButton className={classes.toggle} onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <Text fz="xs" fw={650}>
          {units} {plural(units, "item", "items")}
          {picking && t(" · {0}/{1} picked", done, lines.length)}
        </Text>
        {open ? <IconChevronUp size={14} /> : <IconChevronDown size={14} />}
      </UnstyledButton>
      {open && (
        <Stack gap={8} mt={8}>
          {lines.map(({ item, key }) => (
            <Group key={key} gap={8} wrap="nowrap">
              {picking && <Checkbox size="xs" aria-label={t("Picked {0}", tr(item.productName))} checked={picked.has(key)} onChange={() => togglePicked(key)} />}
              <Thumb src={item.imageUrl} alt="" size={28} />
              <Text fz="xs" lineClamp={1} td={picked.has(key) && picking ? "line-through" : undefined}>
                {item.quantity} × {tr(item.productName)}
              </Text>
            </Group>
          ))}
        </Stack>
      )}
      {action && (
        <Button fullWidth size="xs" mt="sm" variant="light" onClick={onAdvance}>
          {action}
        </Button>
      )}
    </div>
  );
}

function Column({
  column,
  previous,
  dragged,
  picked,
  togglePicked,
}: {
  column: (typeof COLUMNS)[number];
  previous?: (typeof COLUMNS)[number];
  dragged: (id: number, to: OrderStatus) => void;
  picked: Set<string>;
  togglePicked: (key: string) => void;
}) {
  const { data, isLoading } = useAllOrders(column.status, 0, column.status === "DELIVERED" ? 8 : 50);
  const [over, setOver] = useState(false);
  const orders = [...(data?.content ?? [])];
  if (column.status !== "DELIVERED") {
    orders.sort((a, b) => slotKey(a).localeCompare(slotKey(b)));
  }

  return (
    <Box
      className={`${classes.column} ${over ? classes.over : ""}`}
      data-testid={`column-${column.status}`}
      onDragOver={(e) => {
        if (previous) {
          e.preventDefault();
          setOver(true);
        }
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        dragged(Number(e.dataTransfer.getData("text/plain")), column.status);
      }}
    >
      <Group justify="space-between" mb="sm">
        <Text fw={700}>{column.title}</Text>
        <Badge variant="light" color="gray">
          {column.status === "DELIVERED" ? t("latest") : (data?.totalElements ?? "…")}
        </Badge>
      </Group>
      {isLoading && <Loader size="sm" />}
      <Stack gap="sm">
        {orders.map((o) => (
          <OrderCard
            key={o.id}
            order={o}
            action={column.action}
            onAdvance={() => column.next && dragged(o.id, column.next)}
            picked={picked}
            togglePicked={togglePicked}
          />
        ))}
        {!isLoading && orders.length === 0 && (
          <Text fz="sm" c="dimmed" ta="center" py="md">
            {t("Nothing here.")}
          </Text>
        )}
      </Stack>
    </Box>
  );
}

/** Orders as they move through the shop. Drag a card to the next column, or use its button. */
export function PickingBoardPage() {
  const update = useUpdateOrderStatus();
  const [picked, setPicked] = useState<Set<string>>(new Set());

  const togglePicked = (key: string) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });

  // the server refuses moves that skip a step
  const move = (id: number, status: OrderStatus) =>
    update.mutate(
      { id, status },
      { onError: (e) => notifications.show({ color: "red", message: apiMessage(e) ?? t("Couldn't move the order") }) },
    );

  return (
    <Container fluid py="md">
      <PageHeader eyebrow={t("Fulfilment")} title={t("Picking board")} subtitle={t("Earliest delivery first. New paid orders appear by themselves.")} />
      <div className={classes.board}>
        {COLUMNS.map((column, i) => (
          <Column key={column.status} column={column} previous={COLUMNS[i - 1]} dragged={move} picked={picked} togglePicked={togglePicked} />
        ))}
      </div>
    </Container>
  );
}
