import { t, tr } from "@/i18n";
import { Alert, Anchor, Box, Button, Container, Divider, Group, Skeleton, Stack, Table, Text } from "@mantine/core";
import { IconArrowLeft, IconPrinter } from "@tabler/icons-react";
import { Link, useParams } from "react-router-dom";
import { useAddresses } from "@/api/addresses";
import { useOrder } from "@/api/orders";
import { Logo } from "@/components/brand/Logo";
import { formatDate, formatMoney } from "@/lib/format";

/** A clean, printable receipt. The print styles in global.css leave only this sheet on paper. */
export function ReceiptPage() {
  const orderId = Number(useParams().id);
  const { data: order, isLoading, isError } = useOrder(orderId);
  const { data: addresses } = useAddresses();

  if (isLoading) {
    return (
      <Container size="sm" py={48}>
        <Skeleton h={480} radius={28} />
      </Container>
    );
  }
  if (isError || !order) {
    return (
      <Container size="sm" py={48}>
        <Alert color="red">{t("Order not found.")}</Alert>
      </Container>
    );
  }
  const address = addresses?.find((a) => a.id === order.addressId);
  const paid = !["PENDING_PAYMENT", "NEW", "CANCELLED"].includes(order.status);

  return (
    <Container size="sm" py={40}>
      <Group justify="space-between" mb="md" className="no-print">
        <Anchor component={Link} to={`/orders/${order.id}`} fw={600} display="inline-flex" style={{ alignItems: "center", gap: 6 }}>
          <IconArrowLeft size={16} />{" "}{t("Back to the order")}
        </Anchor>
        <Button leftSection={<IconPrinter size={16} />} onClick={() => window.print()}>
          {t("Print or save as PDF")}
        </Button>
      </Group>
      <Box className="surface print-sheet" p="xl" data-testid="receipt">
        <Group justify="space-between" align="flex-start">
          <Logo />
          <Stack gap={0} align="flex-end">
            <Text fw={700}>{t("Receipt #{0}", order.id)}</Text>
            <Text fz="sm" c="dimmed">
              {formatDate(order.createdAt)}
            </Text>
            <Text fz="sm" fw={650} c={paid ? "forest.7" : "tangerine.8"}>
              {paid ? t("Paid") : order.status === "CANCELLED" ? t("Cancelled") : t("Not paid yet")}
            </Text>
          </Stack>
        </Group>
        {address && (
          <Text fz="sm" mt="lg">
            {order.customerName}
            <br />
            {address.street} {address.houseNumber}
            {address.apartment ? t(", apt {0}", address.apartment) : ""}
            <br />
            {address.city} {address.postalCode}
          </Text>
        )}
        <Table mt="lg" verticalSpacing="xs">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>{t("Item")}</Table.Th>
              <Table.Th ta="right">{t("Qty")}</Table.Th>
              <Table.Th ta="right">{t("Price")}</Table.Th>
              <Table.Th ta="right">{t("Amount")}</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {order.items.map((item, i) => (
              <Table.Tr key={i}>
                <Table.Td>
                  {tr(item.productName)}
                  {item.regularPrice != null && t(" (rescue deal)")}
                </Table.Td>
                <Table.Td ta="right">{item.quantity}</Table.Td>
                <Table.Td ta="right">{formatMoney(item.unitPrice)}</Table.Td>
                <Table.Td ta="right">{formatMoney(item.lineTotal)}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
        <Divider my="md" />
        <Stack gap={4} ml="auto" maw={260}>
          {order.subtotal != null && (
            <>
              <Group justify="space-between">
                <Text fz="sm">{t("Items")}</Text>
                <Text fz="sm">{formatMoney(order.subtotal)}</Text>
              </Group>
              {!!order.discount && (
                <Group justify="space-between">
                  <Text fz="sm">{t("Discount ({0})", order.promoCode)}</Text>
                  <Text fz="sm">−{formatMoney(order.discount)}</Text>
                </Group>
              )}
              <Group justify="space-between">
                <Text fz="sm">{t("Delivery")}</Text>
                <Text fz="sm">{order.deliveryFee ? formatMoney(order.deliveryFee) : t("Free")}</Text>
              </Group>
            </>
          )}
          <Group justify="space-between">
            <Text fw={700}>{t("Total")}</Text>
            <Text fw={700}>{formatMoney(order.totalPrice)}</Text>
          </Group>
        </Stack>
        <Text fz="xs" c="dimmed" mt="xl" ta="center">
          {t("Groceries Story is a demo shop. No real payment was taken.")}
        </Text>
      </Box>
    </Container>
  );
}
