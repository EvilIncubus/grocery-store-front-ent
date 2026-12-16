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
          Order not found.
        </Alert>
        <Anchor component={Link} to="/orders" mt="md" display="inline-block">
          Back to orders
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
      onSuccess: () => notifications.show({ color: "forest", message: "Order cancelled" }),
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
    <Container size="xl" py={48}>
      <Anchor component={Link} to="/orders" fw={600} display="inline-flex" style={{ alignItems: "center", gap: 6 }} mb="lg">
        <IconArrowLeft size={16} /> All orders
      </Anchor>

      <PageHeader
        eyebrow={`Placed ${formatDate(order.createdAt)}`}
        title={<>Order <em>#{order.id}</em></>}
        actions={<OrderStatusBadge status={order.status} size="xl" />}
      />

      <Box className="surface" p="xl" mb="xl">
        {cancelled ? (
          <Group gap="sm">
            <ThemeIcon color="red" variant="light" radius="xl" size={40}>
              <IconX size={20} />
            </ThemeIcon>
            <Text fw={600}>This order was cancelled.</Text>
          </Group>
        ) : (
          <Stepper active={step} color="forest" size="sm" allowNextStepsSelect={false} completedIcon={<IconCheck size={16} />}>
            <Stepper.Step label="Placed" description="Waiting for payment" icon={<IconReceipt size={18} />} />
            <Stepper.Step label="Confirmed" description="Payment received" icon={<IconCreditCard size={18} />} />
            <Stepper.Step label="Packing" description="Picked by hand" icon={<IconPackage size={18} />} />
            <Stepper.Step label="On the way" description="Out for delivery" icon={<IconTruckDelivery size={18} />} />
            <Stepper.Step label="Delivered" description="Enjoy!" icon={<IconHome size={18} />} />
          </Stepper>
        )}
      </Box>

      <Grid gap="xl" align="flex-start">
        <Grid.Col span={{ base: 12, md: 8 }}>
          <Box className="surface" p="xl">
            <Text fw={700} fz="lg" mb="md">
              Items
            </Text>
            <Stack gap="md">
              {order.items.map((item) => (
                <Group key={item.productId} wrap="nowrap" gap="md">
                  <Thumb src={item.imageUrl} alt="" size={64} />
                  <Box style={{ flex: 1, minWidth: 0 }}>
                    <Anchor component={Link} to={`/product/${item.productId}`} c="dark" fw={650}>
                      {item.productName}
                    </Anchor>
                    <Text fz="sm" c="dimmed">
                      {item.quantity} × {formatMoney(item.unitPrice)}
                    </Text>
                  </Box>
                  <Text fw={650}>{formatMoney(item.lineTotal)}</Text>
                </Group>
              ))}
            </Stack>
            <Divider my="lg" />
            <Group justify="space-between" align="baseline">
              <Text fw={700}>Total</Text>
              <Text className="price" fz={30} c="forest.9">
                {formatMoney(order.totalPrice)}
              </Text>
            </Group>
          </Box>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 4 }}>
          <Stack gap="xl">
            <Box className="surface" p="xl">
              <Group gap="sm" mb="sm">
                <IconMapPin size={18} color="var(--mantine-color-tangerine-6)" />
                <Text fw={700}>Delivery address</Text>
              </Group>
              {address ? (
                <Text size="sm" lh={1.7}>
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
            </Box>

            <Box className="surface" p="xl">
              <Text fw={700} mb="sm">
                Details
              </Text>
              <Text size="sm" c="dimmed">
                Placed {formatDate(order.createdAt)}
              </Text>
              <Text size="sm" c="dimmed">
                Last update {formatDate(order.updatedAt)}
              </Text>

              <Stack gap="xs" mt="lg">
                {order.status === "PENDING_PAYMENT" && (
                  <Button component={Link} to={`/pay/${order.id}`} fullWidth color="tangerine" size="md">
                    Pay now
                  </Button>
                )}
                {canCancelOrder(order.status) && (
                  <Button variant="light" color="red" fullWidth loading={cancelOrder.isPending} onClick={handleCancel}>
                    Cancel order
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
