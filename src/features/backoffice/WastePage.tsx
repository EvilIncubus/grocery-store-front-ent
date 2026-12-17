import { t, locale, plural, tr } from "@/i18n";
import { useState } from "react";
import {
  Alert,
  Badge,
  Box,
  Button,
  Center,
  Container,
  Grid,
  Group,
  Loader,
  SegmentedControl,
  SimpleGrid,
  Stack,
  Table,
  Text,
  ThemeIcon,
} from "@mantine/core";
import { BarChart } from "@mantine/charts";
import { IconAlertTriangle, IconClockHour4, IconFlame, IconTrashX } from "@tabler/icons-react";
import type { Icon } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import type { ExpiringBatch } from "@/types";
import { useExpiry, useWriteOffExpired } from "@/api/stock";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ExportButton } from "@/components/ExportButton";
import { downloadCsv } from "@/lib/csv";
import { PageHeader } from "@/components/layout/PageHeader";
import { Thumb } from "@/components/layout/Thumb";
import { daysUntil, formatDate, formatMoney } from "@/lib/format";

const monthLabel = (ym: string) =>
  new Date(`${ym}-15T12:00:00Z`).toLocaleDateString(locale, { month: "short", year: "2-digit" });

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

function daysText(b: ExpiringBatch) {
  const left = daysUntil(b.expirationDate);
  if (left < 0) return t("expired {0}d ago", -left);
  if (left === 0) return t("use by today");
  if (left === 1) return t("use by tomorrow");
  return t("{0} days left", left);
}

function BatchList({ rows, empty, mode }: { rows: ExpiringBatch[]; empty: string; mode: "soon" | "expired" | "waste" }) {
  if (rows.length === 0) {
    return (
      <Text c="dimmed" fz="sm" ta="center" py="lg">
        {empty}
      </Text>
    );
  }
  return (
    <Stack gap={10}>
      {rows.map((b) => (
        <Group key={b.batchId} wrap="nowrap" gap="sm" data-testid={`${mode}-batch`}>
          <Thumb src={b.imageUrl} alt="" size={40} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <Text fz="sm" fw={600} lineClamp={1}>
              {tr(b.productName)}
            </Text>
            <Text fz="xs" c={mode === "soon" && daysUntil(b.expirationDate) <= 1 ? "tangerine.8" : "dimmed"}>
              {b.quantity} {plural(b.quantity, "unit", "units")} · {mode === "waste" ? t("batch #{0}", b.batchId) : daysText(b)}
              {mode !== "waste" && ` · ${formatDate(b.expirationDate)}`}
            </Text>
          </div>
          {mode === "soon" && b.dealPercent && (
            <Badge color="tangerine" variant="light" leftSection={<IconFlame size={11} />}>
              −{b.dealPercent}%
            </Badge>
          )}
          <Text fz="sm" fw={650} ta="right" miw={70}>
            {formatMoney(b.costValue)}
          </Text>
        </Group>
      ))}
    </Stack>
  );
}

/** What is about to expire, what already did, and what the bin cost us. */
export function WastePage() {
  const { data, isLoading, isError } = useExpiry();
  const writeOff = useWriteOffExpired();
  const [confirm, setConfirm] = useState(false);
  const [view, setView] = useState("chart");

  const run = () => {
    setConfirm(false);
    writeOff.mutate(undefined, {
      onSuccess: (r) =>
        notifications.show({
          color: "gray",
          message: t("{0} expired units from {1} {2} written off ({3} at cost).", r.units, r.batches, plural(r.batches, "batch", "batches"), formatMoney(r.cost)),
        }),
    });
  };

  const months = (data?.wasteByMonth ?? []).map((m) => ({ month: monthLabel(m.month), cost: m.cost, units: m.units }));

  return (
    <Container size="xl" py="md">
      <PageHeader
        eyebrow={t("Stock")}
        title={t("Expiry & waste")}
        subtitle={t("Sell it before it expires; count what doesn't make it.")}
        actions={
          <Group gap="sm">
          <ExportButton
            disabled={!data}
            onClick={() =>
              data &&
              downloadCsv(
                "expiry-and-waste",
                [t("Section"), t("Product"), t("Units"), t("Use by"), t("Cost")],
                [
                  ...data.expiringSoon.map((b) => ["Expiring", tr(b.productName), b.quantity, b.expirationDate, b.costValue]),
                  ...data.expired.map((b) => ["Expired", tr(b.productName), b.quantity, b.expirationDate, b.costValue]),
                  ...data.recentlyWrittenOff.map((b) => [t("Written off"), tr(b.productName), b.quantity, b.expirationDate, b.costValue]),
                  ...data.wasteByMonth.map((m) => [t("Waste by month"), m.month, m.units, null, m.cost]),
                ],
              )
            }
          />
          <Button
            color="red"
            variant="light"
            leftSection={<IconTrashX size={16} />}
            disabled={!data || data.expired.length === 0}
            loading={writeOff.isPending}
            onClick={() => setConfirm(true)}
          >
            {t("Write off expired")}
          </Button>
          </Group>
        }
      />

      {isLoading && (
        <Center py={80}>
          <Loader />
        </Center>
      )}
      {isError && <Alert color="red">{t("Couldn't load the expiry report.")}</Alert>}

      {data && (
        <>
          <SimpleGrid cols={{ base: 2, md: 4 }} spacing="md" mb="lg">
            <Tile
              label={t("Expiring this week")}
              value={formatMoney(data.atRiskCost)}
              hint={t("{0} units at cost", data.expiringSoon.reduce((s, b) => s + b.quantity, 0))}
              color="tangerine"
              icon={IconClockHour4}
            />
            <Tile
              label={t("On rescue deal")}
              value={String(data.expiringSoon.filter((b) => b.dealPercent).length)}
              hint={t("batches selling 30–50% off")}
              color="tangerine"
              icon={IconFlame}
            />
            <Tile
              label={t("Expired, still on shelf")}
              value={formatMoney(data.expiredCost)}
              hint={t("{0} {1} to clear", data.expired.length, plural(data.expired.length, "batch", "batches"))}
              color="red"
              icon={IconAlertTriangle}
            />
            <Tile
              label={t("Wasted this month")}
              value={formatMoney(data.wasteThisMonth)}
              hint={t("{0} units written off", data.wasteUnitsThisMonth)}
              color="gray"
              icon={IconTrashX}
            />
          </SimpleGrid>

          <Grid gap="lg">
            <Grid.Col span={{ base: 12, md: 7 }}>
              <Box className="surface" p="lg" h="100%">
                <Group justify="space-between" mb="md">
                  <div>
                    <Text fw={700}>{t("Expiring in the next 7 days")}</Text>
                    <Text fz="xs" c="dimmed">
                      {t("First to go first. The last three days sell at a rescue deal.")}
                    </Text>
                  </div>
                </Group>
                <BatchList rows={data.expiringSoon} empty={t("Nothing expires this week.")} mode="soon" />
              </Box>
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 5 }}>
              <Stack gap="lg">
                <Box className="surface" p="lg">
                  <Text fw={700} mb="md">
                    {t("Expired, waiting to be cleared")}
                  </Text>
                  <BatchList rows={data.expired} empty={t("Nothing past its date. Nice.")} mode="expired" />
                </Box>
                <Box className="surface" p="lg">
                  <Group justify="space-between" mb="md">
                    <div>
                      <Text fw={700}>{t("Waste at cost")}</Text>
                      <Text fz="xs" c="dimmed">
                        {t("last six months")}
                      </Text>
                    </div>
                    <SegmentedControl
                      size="xs"
                      radius="xl"
                      value={view}
                      onChange={setView}
                      data={[
                        { value: "chart", label: t("Chart") },
                        { value: "table", label: t("Table") },
                      ]}
                    />
                  </Group>
                  {view === "chart" ? (
                    <BarChart
                      h={200}
                      data={months}
                      dataKey="month"
                      series={[{ name: "cost", label: t("Waste"), color: "tangerine.6" }]}
                      valueFormatter={(v) => formatMoney(v)}
                      gridAxis="y"
                      tickLine="none"
                      barProps={{ radius: [4, 4, 0, 0] }}
                      maxBarWidth={28}
                    />
                  ) : (
                    <Table>
                      <Table.Thead>
                        <Table.Tr>
                          <Table.Th>{t("Month")}</Table.Th>
                          <Table.Th ta="right">{t("Units")}</Table.Th>
                          <Table.Th ta="right">{t("Cost")}</Table.Th>
                        </Table.Tr>
                      </Table.Thead>
                      <Table.Tbody>
                        {months.map((m) => (
                          <Table.Tr key={m.month}>
                            <Table.Td>{m.month}</Table.Td>
                            <Table.Td ta="right">{m.units}</Table.Td>
                            <Table.Td ta="right">{formatMoney(m.cost)}</Table.Td>
                          </Table.Tr>
                        ))}
                      </Table.Tbody>
                    </Table>
                  )}
                </Box>
                <Box className="surface" p="lg">
                  <Text fw={700} mb="md">
                    {t("Recently written off")}
                  </Text>
                  <BatchList rows={data.recentlyWrittenOff} empty={t("No waste recorded yet.")} mode="waste" />
                </Box>
              </Stack>
            </Grid.Col>
          </Grid>
        </>
      )}

      <ConfirmDialog
        opened={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={run}
        title={t("Write off expired stock")}
        message={
          data
            ? t("Throw away {0} expired units from {1} batches ({2} at cost)? They count as waste.", data.expired.reduce((s, b) => s + b.quantity, 0), data.expired.length, formatMoney(data.expiredCost))
            : ""
        }
        confirmLabel={t("Write off")}
        loading={writeOff.isPending}
      />
    </Container>
  );
}
