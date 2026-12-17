import { t, tr } from "@/i18n";
import {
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
  Stepper,
  Text,
  ThemeIcon,
} from "@mantine/core";
import {
  IconArrowLeft,
  IconCheck,
  IconCreditCard,
  IconHome,
  IconMapPin,
  IconPackage,
  IconReceipt,
  IconRepeat,
  IconTruckDelivery,
  IconX,
} from "@tabler/icons-react";
import type { OrderStatus } from "@/types";
import { PageHeader } from "@/components/layout/PageHeader";
import { Thumb } from "@/components/layout/Thumb";

const TRACK: OrderStatus[] = ["PENDING_PAYMENT", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];
import { notifications } from "@mantine/notifications";
import { Link, useParams } from "react-router-dom";
import { useAddresses } from "@/api/addresses";
import { useCancelOrder, useOrder } from "@/api/orders";
import { useReorder } from "@/api/shop";
import { notifyFill } from "@/features/recipes/useRecipeBasket";
import { canCancelOrder, OrderStatusBadge } from "@/components/OrderStatusBadge";
import { formatDate, formatMoney } from "@/lib/format";

export function OrderDetailPage() {
  const { id } = useParams();
  const orderId = Number(id);
  const { data: order, isLoading, isError } = useOrder(orderId);
  const { data: addresses } = useAddresses();
  const cancelOrder = useCancelOrder();
  const reorder = useReorder();

  if (isLoading) {
    return (
      <Container size="xl" py={48}>
        <Skeleton h={48} w={260} mb={32} />
        <Skeleton h={120} radius={28} mb="xl" />
        <Skeleton h={300} radius={28} />
      </Container>
    );
  }

  if (isError || !order) {
    return (
      <Container size="md" py={48}>
        <Alert color="red" radius="lg">
          {t("Order not found.")}
        </Alert>
        <Anchor component={Link} to="/orders" mt="md" display="inline-block">
          {t("Back to orders")}
        </Anchor>
      </Container>
    );
  }

  const address = addresses?.find((a) => a.id === order.addressId);
  const cancelled = order.status === "CANCELLED";
  // the step the order has reached counts as done; Delivered completes the whole track
  const step = Math.max(0, TRACK.indexOf(order.status === "NEW" ? "PENDING_PAYMENT" : order.status)) + 1;

  const handleCancel = () => {
    cancelOrder.mutate(order.id, {
      onSuccess: () => notifications.show({ color: "forest", message: t("Order cancelled") }),
      onError: (e) => {
        const status = (e as { response?: { status?: number } })?.response?.status;
        notifications.show({
          color: "red",
          message: status === 409 ? t("This order can no longer be cancelled.") : t("Couldn't cancel order"),
        });
      },
    });
  };

  return (
    <Container size="xl" py={48}>
      <Anchor component={Link} to="/orders" fw={600} display="inline-flex" style={{ alignItems: "center", gap: 6 }} mb="lg">
        <IconArrowLeft size={16} />{" "}{t("All orders")}
      </Anchor>

      <PageHeader
        eyebrow={t("Placed {0}", formatDate(order.createdAt))}
        title={<>{t("Order")}{" "}<em>#{order.id}</em></>}
        actions={<OrderStatusBadge status={order.status} size="xl" />}
      />

      <Box className="surface" p="xl" mb="xl">
        {cancelled ? (
          <Group gap="sm">
            <ThemeIcon color="red" variant="light" radius="xl" size={40}>
              <IconX size={20} />
            </ThemeIcon>
            <Text fw={600}>{t("This order was cancelled.")}</Text>
          </Group>
        ) : (
          <Stepper active={step} color="forest" size="sm" allowNextStepsSelect={false} completedIcon={<IconCheck size={16} />}>
            <Stepper.Step label={t("Placed")} description={t("Waiting for payment")} icon={<IconReceipt size={18} />} />
            <Stepper.Step label={t("Confirmed")} description={t("Payment received")} icon={<IconCreditCard size={18} />} />
            <Stepper.Step label={t("Packing")} description={t("Picked by hand")} icon={<IconPackage size={18} />} />
            <Stepper.Step label={t("On the way")} description={t("Out for delivery")} icon={<IconTruckDelivery size={18} />} />
            <Stepper.Step label={t("Delivered")} description={t("Enjoy!")} icon={<IconHome size={18} />} />
          </Stepper>
        )}
      </Box>

      <Grid gap="xl" align="flex-start">
        <Grid.Col span={{ base: 12, md: 8 }}>
          <Box className="surface" p="xl">
            <Text fw={700} fz="lg" mb="md">
              {t("Items")}
            </Text>
            <Stack gap="md">
              {order.items.map((item, i) => (
                <Group key={`${item.productId}-${i}`} wrap="nowrap" gap="md">
                  <Thumb src={item.imageUrl} alt="" size={64} />
                  <Box style={{ flex: 1, minWidth: 0 }}>
                    <Anchor component={Link} to={`/product/${item.productId}`} c="var(--mantine-color-text)" fw={650}>
                      {tr(item.productName)}
                    </Anchor>
                    <Text fz="sm" c="dimmed">
                      {item.quantity} × {formatMoney(item.unitPrice)}
                      {item.regularPrice != null && (
                        <>
                          {" "}
                          <Text component="s" fz="xs" c="dimmed">
                            {formatMoney(item.regularPrice)}
                          </Text>{" "}
                          <Text component="span" fz="xs" c="tangerine.8" fw={700}>
                            {t("rescue deal")}
                          </Text>
                        </>
                      )}
                    </Text>
                  </Box>
                  <Text fw={650}>{formatMoney(item.lineTotal)}</Text>
                </Group>
              ))}
            </Stack>
            <Divider my="lg" />
            {order.subtotal != null && (
              <Stack gap={4} mb="sm">
                <Group justify="space-between">
                  <Text c="dimmed" fz="sm">{t("Items")}</Text>
                  <Text fz="sm">{formatMoney(order.subtotal)}</Text>
                </Group>
                {!!order.discount && (
                  <Group justify="space-between">
                    <Text c="forest.7" fz="sm">{t("Discount ({0})", order.promoCode)}</Text>
                    <Text c="forest.7" fz="sm">−{formatMoney(order.discount)}</Text>
                  </Group>
                )}
                <Group justify="space-between">
                  <Text c="dimmed" fz="sm">{t("Delivery")}</Text>
                  <Text fz="sm">{order.deliveryFee ? formatMoney(order.deliveryFee) : t("Free")}</Text>
                </Group>
              </Stack>
            )}
            <Group justify="space-between" align="baseline">
              <Text fw={700}>{t("Total")}</Text>
              <Text className="price" fz={30} c="var(--brand-text)">
                {formatMoney(order.totalPrice)}
              </Text>
            </Group>
          </Box>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 4 }}>
          <Stack gap="xl">
            <Button
              size="lg"
              variant="light"
              leftSection={<IconRepeat size={18} />}
              loading={reorder.isPending}
              data-testid="reorder"
              onClick={() =>
                reorder.mutate(order.id, {
                  onSuccess: (r) => notifyFill(r, t("Order #{0}", order.id)),
                })
              }
            >
              {t("Order these again")}
            </Button>
            <Button component={Link} to={`/orders/${order.id}/receipt`} variant="default" leftSection={<IconReceipt size={18} />}>
              {t("Receipt")}
            </Button>
            {order.deliveryDate && order.deliverySlot && (
              <Box className="surface" p="xl">
                <Group gap="sm" mb="sm">
                  <IconTruckDelivery size={18} color="var(--mantine-color-tangerine-6)" />
                  <Text fw={700}>{t("Delivery time")}</Text>
                </Group>
                <Text size="sm" lh={1.7}>
                  {formatDate(order.deliveryDate)}
                  <br />
                  {order.deliverySlot.replace("-", "–")}
                </Text>
              </Box>
            )}
            <Box className="surface" p="xl">
              <Group gap="sm" mb="sm">
                <IconMapPin size={18} color="var(--mantine-color-tangerine-6)" />
                <Text fw={700}>{t("Delivery address")}</Text>
              </Group>
              {address ? (
                <Text size="sm" lh={1.7}>
                  {address.street} {address.houseNumber}
                  {address.apartment ? t(", apt {0}", address.apartment) : ""}
                  <br />
                  {address.city}, {address.postalCode}
                </Text>
              ) : (
                <Text size="sm" c="dimmed">
                  {t("Address #{0}", order.addressId)}
                </Text>
              )}
            </Box>

            <Box className="surface" p="xl">
              <Text fw={700} mb="sm">
                {t("Details")}
              </Text>
              <Text size="sm" c="dimmed">
                {t("Placed {0}", formatDate(order.createdAt))}
              </Text>
              <Text size="sm" c="dimmed">
                {t("Last update {0}", formatDate(order.updatedAt))}
              </Text>

              <Stack gap="xs" mt="lg">
                {order.status === "PENDING_PAYMENT" && (
                  <Button component={Link} to={`/pay/${order.id}`} fullWidth color="tangerine" size="md">
                    {t("Pay now")}
                  </Button>
                )}
                {canCancelOrder(order.status) && (
                  <Button variant="light" color="red" fullWidth loading={cancelOrder.isPending} onClick={handleCancel}>
                    {t("Cancel order")}
                  </Button>
                )}
              </Stack>
            </Box>
          </Stack>
        </Grid.Col>
      </Grid>
    </Container>
  );
}
