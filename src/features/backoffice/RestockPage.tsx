import { t, plural, tr } from "@/i18n";
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Badge,
  Box,
  Button,
  Center,
  Checkbox,
  Container,
  Group,
  Loader,
  NumberInput,
  SegmentedControl,
  SimpleGrid,
  Table,
  Text,
  TextInput,
  ThemeIcon,
} from "@mantine/core";
import {
  IconAlertTriangle,
  IconCircleCheck,
  IconFlame,
  IconPackageOff,
  IconShoppingCartPlus,
  IconTruckDelivery,
} from "@tabler/icons-react";
import type { Icon } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import { Link } from "react-router-dom";
import type { RestockSuggestion, Urgency } from "@/types";
import { usePurchaseOrder, useRestock } from "@/api/stock";
import { ExportButton } from "@/components/ExportButton";
import { downloadCsv } from "@/lib/csv";
import { PageHeader } from "@/components/layout/PageHeader";
import { Thumb } from "@/components/layout/Thumb";
import { formatMoney } from "@/lib/format";

const URGENCY: Record<Urgency, { label: string; color: string; icon: Icon }> = {
  OUT: { label: t("Sold out"), color: "red", icon: IconPackageOff },
  CRITICAL: { label: t("Under 3 days"), color: "tangerine", icon: IconFlame },
  LOW: { label: t("Under a week"), color: "yellow", icon: IconAlertTriangle },
  OK: { label: t("Fine"), color: "forest", icon: IconCircleCheck },
};

function UrgencyBadge({ urgency }: { urgency: Urgency }) {
  const u = URGENCY[urgency];
  const UIcon = u.icon;
  return (
    <Badge variant="light" color={u.color} leftSection={<UIcon size={12} />}>
      {u.label}
    </Badge>
  );
}

function Tile({ label, value, hint, color, icon: TIcon }: { label: string; value: string; hint: string; color: string; icon: Icon }) {
  return (
    <Box className="surface" p="lg">
      <Group justify="space-between" mb={6}>
        <Text fz="sm" fw={650} c="dimmed">
          {label}
        </Text>
        <ThemeIcon variant="light" color={color} radius="xl" size={32}>
          <TIcon size={17} />
        </ThemeIcon>
      </Group>
      <Text className="price" fz={30} lh={1.1}>
        {value}
      </Text>
      <Text fz="xs" c="dimmed" mt={4}>
        {hint}
      </Text>
    </Box>
  );
}

const tomorrow = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
};

/**
 * Restock suggestions: how fast each product sells (last 28 days of paid orders), how long the shelves last,
 * and how much to order to cover two days of delivery plus two weeks of selling. Ticked lines become a
 * purchase order; the batches then wait in "Ordered" until they are received.
 */
export function RestockPage() {
  const { data, isLoading, isError } = useRestock();
  const order = usePurchaseOrder();
  const [qty, setQty] = useState<Record<number, number>>({});
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [vendor, setVendor] = useState("ALL");
  const [expected, setExpected] = useState(tomorrow());

  // the urgent lines start ticked
  useEffect(() => {
    if (!data) {
      return;
    }
    setPicked(new Set(data.filter((s) => s.urgency !== "OK").map((s) => s.productId)));
    setQty(Object.fromEntries(data.map((s) => [s.productId, s.suggestedQuantity])));
  }, [data]);

  const vendors = useMemo(() => {
    const names = new Map<number, string>();
    (data ?? []).forEach((s) => names.set(s.vendorId, s.vendorName));
    return [...names.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [data]);

  const rows = (data ?? []).filter((s) => vendor === "ALL" || String(s.vendorId) === vendor);
  const qtyOf = (s: RestockSuggestion) => qty[s.productId] ?? s.suggestedQuantity;
  const chosen = rows.filter((s) => picked.has(s.productId) && qtyOf(s) > 0);
  const total = chosen.reduce((sum, s) => sum + qtyOf(s) * s.unitCost, 0);
  const counts = (u: Urgency) => (data ?? []).filter((s) => s.urgency === u).length;

  const toggle = (id: number) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });

  const allPicked = rows.length > 0 && rows.every((s) => picked.has(s.productId));
  const toggleAll = () =>
    setPicked((prev) => {
      const next = new Set(prev);
      rows.forEach((s) => (allPicked ? next.delete(s.productId) : next.add(s.productId)));
      return next;
    });

  const place = () =>
    order.mutate(
      { expectedDate: expected, lines: chosen.map((s) => ({ productId: s.productId, quantity: qtyOf(s) })) },
      {
        onSuccess: (batches) => {
          notifications.show({
            color: "green",
            title: t("Purchase order sent"),
            message: t("{0} {1} ordered for {2}. Receive them on the Batches page when they arrive.", batches.length, plural(batches.length, "line", "lines"), formatMoney(total)),
          });
          setPicked(new Set());
        },
      },
    );

  return (
    <Container size="xl" py="md">
      <PageHeader
        eyebrow={t("Purchasing")}
        title={t("Restock")}
        subtitle={t("What sells, what runs out, and what to order before it does.")}
        actions={
          <Group gap="sm">
            <ExportButton
              disabled={!data}
              onClick={() =>
                downloadCsv(
                  "restock",
                  [t("Product"), t("Supplier"), t("In stock"), t("On order"), t("Sold in 4 weeks"), t("Days left"), t("Suggested"), t("Unit cost")],
                  rows.map((s) => [tr(s.productName), s.vendorName, s.inStock, s.onOrder, s.soldLast28Days, s.daysLeft, qtyOf(s), s.unitCost]),
                )
              }
            />
            <Button variant="default" component={Link} to="/staff/batches" leftSection={<IconTruckDelivery size={16} />}>
              {t("Deliveries on order")}
            </Button>
          </Group>
        }
      />

      {isLoading && (
        <Center py={80}>
          <Loader />
        </Center>
      )}
      {isError && <Alert color="red">{t("Couldn't load suggestions.")}</Alert>}

      {data && (
        <>
          <SimpleGrid cols={{ base: 2, md: 4 }} spacing="md" mb="lg">
            <Tile label={t("Sold out")} value={String(counts("OUT"))} hint={t("nothing left to sell")} color="red" icon={IconPackageOff} />
            <Tile label={t("Critical")} value={String(counts("CRITICAL"))} hint={t("runs out within 3 days")} color="tangerine" icon={IconFlame} />
            <Tile label={t("Low")} value={String(counts("LOW"))} hint={t("runs out within a week")} color="yellow" icon={IconAlertTriangle} />
            <Tile
              label={t("Ticked to order")}
              value={formatMoney(total)}
              hint={t("{0} {1} at the last price paid", chosen.length, plural(chosen.length, "line", "lines"))}
              color="forest"
              icon={IconShoppingCartPlus}
            />
          </SimpleGrid>

          {data.length === 0 ? (
            <Box className="surface" p="xl">
              <Text ta="center" c="dimmed">
                {t("Shelves are full and nothing runs out in the next two weeks.")}
              </Text>
            </Box>
          ) : (
            <Box className="surface" p={0} style={{ overflow: "hidden" }}>
              <Group justify="space-between" p="md" wrap="wrap" gap="sm">
                <SegmentedControl
                  size="xs"
                  radius="xl"
                  value={vendor}
                  onChange={setVendor}
                  data={[{ value: "ALL", label: t("All suppliers") }, ...vendors.map(([id, name]) => ({ value: String(id), label: name }))]}
                  style={{ maxWidth: "100%", overflowX: "auto" }}
                />
                <Group gap="sm" wrap="nowrap">
                  <TextInput
                    type="date"
                    size="xs"
                    aria-label={t("Expected delivery")}
                    leftSection={<IconTruckDelivery size={14} />}
                    value={expected}
                    min={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => setExpected(e.currentTarget.value)}
                  />
                  <Button
                    size="xs"
                    leftSection={<IconShoppingCartPlus size={15} />}
                    disabled={chosen.length === 0}
                    loading={order.isPending}
                    onClick={place}
                    data-testid="place-purchase-order"
                  >
                    {t("Order")}{" "}{chosen.length || ""} {plural(chosen.length, "line", "lines")}
                  </Button>
                </Group>
              </Group>
              <Table.ScrollContainer minWidth={880}>
                <Table verticalSpacing="sm" highlightOnHover>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th w={40}>
                        <Checkbox aria-label={t("Tick all")} checked={allPicked} onChange={toggleAll} />
                      </Table.Th>
                      <Table.Th>{t("Product")}</Table.Th>
                      <Table.Th>{t("Shelves")}</Table.Th>
                      <Table.Th ta="right">{t("Sells / day")}</Table.Th>
                      <Table.Th ta="right">{t("In stock")}</Table.Th>
                      <Table.Th ta="right">{t("On order")}</Table.Th>
                      <Table.Th ta="right">{t("Days left")}</Table.Th>
                      <Table.Th ta="right" w={120}>
                        {t("Order")}
                      </Table.Th>
                      <Table.Th ta="right">{t("Cost")}</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {rows.map((s) => (
                      <Table.Tr key={s.productId} data-testid="restock-row">
                        <Table.Td>
                          <Checkbox
                            aria-label={t("Order {0}", tr(s.productName))}
                            checked={picked.has(s.productId)}
                            onChange={() => toggle(s.productId)}
                          />
                        </Table.Td>
                        <Table.Td>
                          <Group gap="sm" wrap="nowrap">
                            <Thumb src={s.imageUrl} alt="" size={38} />
                            <div style={{ minWidth: 0 }}>
                              <Text fw={600} fz="sm" lineClamp={1}>
                                {tr(s.productName)}
                              </Text>
                              <Text fz="xs" c="dimmed">
                                {tr(s.vendorName)}
                              </Text>
                            </div>
                          </Group>
                        </Table.Td>
                        <Table.Td>
                          <UrgencyBadge urgency={s.urgency} />
                        </Table.Td>
                        <Table.Td ta="right">
                          <Text fz="sm">{s.dailySales.toFixed(1)}</Text>
                          <Text fz="xs" c="dimmed">
                            {t("{0} in 4 wks", s.soldLast28Days)}
                          </Text>
                        </Table.Td>
                        <Table.Td ta="right">{s.inStock}</Table.Td>
                        <Table.Td ta="right" c={s.onOrder > 0 ? "blue.7" : "dimmed"}>
                          {s.onOrder || "—"}
                        </Table.Td>
                        <Table.Td ta="right" fw={650}>
                          {s.daysLeft === null ? "—" : s.daysLeft.toFixed(1)}
                        </Table.Td>
                        <Table.Td ta="right">
                          <NumberInput
                            size="xs"
                            min={0}
                            value={qtyOf(s)}
                            onChange={(v) => setQty((prev) => ({ ...prev, [s.productId]: Number(v) || 0 }))}
                            aria-label={t("Quantity of {0}", tr(s.productName))}
                            w={90}
                            ml="auto"
                          />
                        </Table.Td>
                        <Table.Td ta="right">
                          <Text fz="sm">{formatMoney(qtyOf(s) * s.unitCost)}</Text>
                          <Text fz="xs" c="dimmed">
                            {t("{0} each", formatMoney(s.unitCost))}
                          </Text>
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </Table.ScrollContainer>
            </Box>
          )}
          <Text fz="xs" c="dimmed" mt="md">
            {t("Suggested amounts cover two days for delivery plus two weeks of sales at the last four weeks' pace, minus what is on the shelves and already on order. A sold-out product with no recent sales gets a starter order of 10.")}
          </Text>
        </>
      )}
    </Container>
  );
}
