import { t } from "@/i18n";
import { Badge } from "@mantine/core";
import type { OrderStatus } from "@/types";

const COLORS: Record<OrderStatus, string> = {
  NEW: "gray",
  PENDING_PAYMENT: "tangerine",
  CONFIRMED: "forest",
  PROCESSING: "indigo",
  SHIPPED: "cyan",
  DELIVERED: "forest",
  CANCELLED: "red",
};

const LABELS: Record<OrderStatus, string> = {
  NEW: t("New"),
  PENDING_PAYMENT: t("Pending payment"),
  CONFIRMED: t("Confirmed"),
  PROCESSING: t("Processing"),
  SHIPPED: t("Shipped"),
  DELIVERED: t("Delivered"),
  CANCELLED: t("Cancelled"),
};

/** An order's status is non-cancelable once shipped, delivered, or already cancelled. */
export function canCancelOrder(status: OrderStatus): boolean {
  return !["SHIPPED", "DELIVERED", "CANCELLED"].includes(status);
}

/** Valid forward transitions staff may apply (cancel is handled separately). */
const FLOW: Record<OrderStatus, OrderStatus[]> = {
  NEW: ["CONFIRMED"],
  PENDING_PAYMENT: ["CONFIRMED"],
  CONFIRMED: ["PROCESSING"],
  PROCESSING: ["SHIPPED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export function nextStatuses(status: OrderStatus): OrderStatus[] {
  return FLOW[status];
}

export const ORDER_STATUSES: OrderStatus[] = [
  "NEW",
  "PENDING_PAYMENT",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export const statusLabel = (status: OrderStatus) => LABELS[status];

export function OrderStatusBadge({ status, size = "md" }: { status: OrderStatus; size?: "sm" | "md" | "lg" | "xl" }) {
  return (
    <Badge
      color={COLORS[status]}
      variant={status === "DELIVERED" ? "filled" : "light"}
      size={size}
      data-testid="order-status"
      data-status={status}
    >
      {LABELS[status]}
    </Badge>
  );
}
