import { t, locale, plural, tr } from "@/i18n";
import { useMemo, useState } from "react";
import {
  Alert,
  Badge,
  Box,
  Container,
  Grid,
  Group,
  Progress,
  SegmentedControl,
  Select,
  SimpleGrid,
  Skeleton,
  Stack,
  Table,
  Text,
  ThemeIcon,
  Title,
  Tooltip,
} from "@mantine/core";
import { BarChart, LineChart } from "@mantine/charts";
import {
  IconArrowDownRight,
  IconArrowUpRight,
  IconBasket,
  IconCash,
  IconChartLine,
  IconMinus,
  IconPigMoney,
  IconReceipt,
  IconTruckDelivery,
  IconUserPlus,
} from "@tabler/icons-react";
import type { Icon } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useStats } from "@/api/stats";
import { ExportButton } from "@/components/ExportButton";
import { downloadCsv } from "@/lib/csv";
import { PageHeader } from "@/components/layout/PageHeader";
import { Thumb } from "@/components/layout/Thumb";
import { formatMoney } from "@/lib/format";
import type { Kpi, Slice, StatsOverview } from "@/types/stats";
import classes from "./Analytics.module.css";

const REVENUE = "forest.6";
const SPEND = "tangerine.6";

const monthName = (ym: string, style: "long" | "short" = "long") => {
  const [y, m] = ym.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleString(locale, { month: style, timeZone: "UTC" });
};
const monthLabel = (ym: string) => `${monthName(ym)} ${ym.slice(0, 4)}`;

/** $1.2k style for axes; full money in tooltips and figures. */
const shortMoney = (n: number) =>
  Math.abs(n) >= 1000 ? `$${(n / 1000).toFixed(Math.abs(n) >= 10000 ? 0 : 1)}k` : `$${Math.round(n)}`;

function lastMonths(count: number): { value: string; label: string }[] {
  const now = new Date();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const value = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    return { value, label: i === 0 ? t("{0} (so far)", monthLabel(value)) : monthLabel(value) };
  });
}

function Card({ title, hint, action, children }: { title: string; hint?: ReactNode; action?: ReactNode; children: ReactNode }) {
  return (
    <Box className="surface" p={{ base: "md", md: "lg" }} h="100%">
      <Group justify="space-between" align="flex-start" mb="md" wrap="nowrap">
        <div>
          <Title order={3} fz={20}>
            {title}
          </Title>
          {hint && (
            <Text size="sm" c="dimmed" mt={2}>
              {hint}
            </Text>
          )}
        </div>
        {action}
      </Group>
      {children}
    </Box>
  );
}

/** Change against the comparison period: arrow + text, so it never relies on colour alone. */
function Delta({ kpi, goodWhenUp, format }: { kpi: Kpi; goodWhenUp: boolean | null; format: (n: number) => string }) {
  if (kpi.change === null) {
    return (
      <Text size="sm" c="dimmed">
        {t("nothing to compare yet")}
      </Text>
    );
  }
  const up = kpi.change > 0;
  const flat = kpi.change === 0;
  const good = goodWhenUp === null || flat ? null : up === goodWhenUp;
  const color = good === null ? "gray" : good ? "forest" : "red";
  const ArrowIcon = flat ? IconMinus : up ? IconArrowUpRight : IconArrowDownRight;
  return (
    <Group gap={6} wrap="nowrap">
      <Badge
        color={color}
        variant="light"
        size="md"
        leftSection={<ArrowIcon size={14} stroke={2.2} />}
        className={classes.delta}
      >
        {up ? "+" : ""}
        {kpi.change.toFixed(1)}%
      </Badge>
      <Text size="sm" c="dimmed" lineClamp={1}>
        {t("vs {0}", format(kpi.previous))}
      </Text>
    </Group>
  );
}

function KpiTile({
  label,
  icon: TileIcon,
  kpi,
  format,
  goodWhenUp,
  note,
  tone = "forest",
}: {
  label: string;
  icon: Icon;
  kpi: Kpi;
  format: (n: number) => string;
  goodWhenUp: boolean | null;
  note?: ReactNode;
  tone?: string;
}) {
  return (
    <Box className="surface" p="lg" data-testid="kpi">
      <Group justify="space-between" mb="sm">
        <Text size="sm" fw={650} c="dimmed">
          {label}
        </Text>
        <ThemeIcon variant="light" color={tone} radius="xl" size={34}>
          <TileIcon size={18} />
        </ThemeIcon>
      </Group>
      <Group gap={8} align="baseline">
        <Text className="price" fz={32} lh={1.1}>
          {format(kpi.current)}
        </Text>
        {note}
      </Group>
      <Box mt="sm">
        <Delta kpi={kpi} goodWhenUp={goodWhenUp} format={format} />
      </Box>
    </Box>
  );
}

/** A ranked list with thin meters: one hue, the longest bar is the biggest share. */
function MeterList({ items, color, unit }: { items: Slice[]; color: string; unit: (s: Slice) => string }) {
  const total = items.reduce((sum, s) => sum + s.value, 0);
  const max = Math.max(...items.map((s) => s.value), 1);
  if (items.length === 0) {
    return (
      <Text size="sm" c="dimmed">
        {t("No data for this month yet.")}
      </Text>
    );
  }
  return (
    <Stack gap={12}>
      {items.map((s) => (
        <div key={s.name}>
          <Group justify="space-between" gap="xs" mb={4} wrap="nowrap">
            <Text size="sm" fw={600} lineClamp={1}>
              {tr(s.name)}
            </Text>
            <Text size="sm" fw={650} className="price" style={{ flex: "none" }}>
              {formatMoney(s.value)}
            </Text>
          </Group>
          <Progress value={(s.value / max) * 100} color={color} size={8} radius="xl" aria-label={tr(s.name)} />
          <Text size="xs" c="dimmed" mt={3}>
            {unit(s)} · {total ? Math.round((s.value / total) * 100) : 0}{t("% of the total")}
          </Text>
        </div>
      ))}
    </Stack>
  );
}

const STATUS_LABEL: Record<string, string> = {
  NEW: "New",
  PENDING_PAYMENT: t("Awaiting payment"),
  CONFIRMED: t("Confirmed"),
  PROCESSING: t("Packing"),
  SHIPPED: t("On the way"),
  DELIVERED: t("Delivered"),
  CANCELLED: t("Cancelled"),
};

function Overview({ data }: { data: StatsOverview }) {
  const [trendView, setTrendView] = useState("chart");
  const cur = monthName(data.month);
  const prev = monthName(data.previousMonth);
  const comparedWith = data.monthToDate
    ? `${prev} 1–${data.days.filter((d) => d.current !== null).length}`
    : monthLabel(data.previousMonth);
  const months = data.months.map((m, i) => ({
    ...m,
    label: monthName(m.month, "short") + (data.monthToDate && i === data.months.length - 1 ? t(" (so far)") : ""),
  }));
  const count = (n: number) => String(Math.round(n));

  return (
    <Stack gap="lg">
      <Text size="sm" c="dimmed" mt={-20}>
        {data.monthToDate ? t("{0} so far", cur) : monthLabel(data.month)}{t(", compared with {0}. Revenue counts paid orders; spending is the cost of stock received.", comparedWith)}
      </Text>

      <SimpleGrid cols={{ base: 1, xs: 2, lg: 3 }} spacing="lg">
        <KpiTile label={t("Revenue")} icon={IconCash} kpi={data.revenue} format={formatMoney} goodWhenUp />
        <KpiTile
          label={t("Spent on stock")}
          icon={IconTruckDelivery}
          kpi={data.spend}
          format={formatMoney}
          goodWhenUp={null}
          tone="tangerine"
        />
        <KpiTile
          label={t("Profit")}
          icon={IconPigMoney}
          kpi={data.profit}
          format={formatMoney}
          goodWhenUp
          note={
            data.margin !== null ? (
              <Tooltip label={t("Profit as a share of revenue")}>
                <Badge variant="outline" color="forest" size="sm">
                  {t("{0}% margin", data.margin.toFixed(1))}
                </Badge>
              </Tooltip>
            ) : null
          }
        />
        <KpiTile label={t("Paid orders")} icon={IconReceipt} kpi={data.orders} format={count} goodWhenUp />
        <KpiTile label={t("Average basket")} icon={IconBasket} kpi={data.averageOrder} format={formatMoney} goodWhenUp />
        <KpiTile label={t("New customers")} icon={IconUserPlus} kpi={data.newCustomers} format={count} goodWhenUp />
      </SimpleGrid>

      <Grid gap="lg">
        <Grid.Col span={{ base: 12, lg: 8 }}>
          <Card title={t("Revenue pace")} hint={t("Running total by day of the month: {0} against {1}", cur, prev)}>
            <LineChart
              h={290}
              data={data.days}
              dataKey="day"
              series={[
                { name: "currentTotal", label: cur, color: REVENUE },
                { name: "previousTotal", label: prev, color: "gray.5", strokeDasharray: "6 4" },
              ]}
              curveType="monotone"
              withDots={false}
              strokeWidth={2.5}
              withLegend
              legendProps={{ verticalAlign: "top", height: 36 }}
              gridAxis="y"
              tickLine="none"
              valueFormatter={(v) => formatMoney(v)}
              yAxisProps={{ tickFormatter: shortMoney, width: 56 }}
              xAxisProps={{ interval: 4 }}
              connectNulls={false}
            />
          </Card>
        </Grid.Col>
        <Grid.Col span={{ base: 12, lg: 4 }}>
          <Card title={t("Best sellers")} hint={t("By revenue in {0}", cur)}>
            {data.topProducts.length === 0 ? (
              <Text size="sm" c="dimmed">
                {t("No sales yet this month.")}
              </Text>
            ) : (
              <Stack gap={10}>
                {data.topProducts.map((p, i) => (
                  <Group key={p.productId} gap="sm" wrap="nowrap">
                    <Text className={classes.rank}>{i + 1}</Text>
                    <Thumb src={p.imageUrl} alt="" size={40} />
                    <Box style={{ flex: 1, minWidth: 0 }}>
                      <Text size="sm" fw={650} lineClamp={1} component={Link} to={`/product/${p.productId}`} className={classes.link}>
                        {tr(p.name)}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {t("{0} sold", p.quantity)}
                      </Text>
                    </Box>
                    <Text size="sm" className="price">
                      {formatMoney(p.revenue)}
                    </Text>
                  </Group>
                ))}
              </Stack>
            )}
          </Card>
        </Grid.Col>

        <Grid.Col span={12}>
          <Card
            title={t("Last six months")}
            hint={t("What came in against what stock cost. Hover a month for its profit.")}
            action={
              <SegmentedControl
                size="xs"
                value={trendView}
                onChange={setTrendView}
                data={[
                  { value: "chart", label: t("Chart") },
                  { value: "table", label: t("Table") },
                ]}
              />
            }
          >
            {trendView === "chart" ? (
              <BarChart
                h={300}
                data={months}
                dataKey="label"
                series={[
                  { name: "revenue", label: t("Revenue"), color: REVENUE },
                  { name: "spend", label: t("Spent on stock"), color: SPEND },
                ]}
                withLegend
                legendProps={{ verticalAlign: "top", height: 36 }}
                gridAxis="y"
                tickLine="none"
                valueFormatter={(v) => formatMoney(v)}
                yAxisProps={{ tickFormatter: shortMoney, width: 56 }}
                barProps={{ radius: [4, 4, 0, 0] }}
                maxBarWidth={36}
                tooltipProps={{
                  content: ({ label, payload }) => {
                    const row = payload?.[0]?.payload as (typeof months)[number] | undefined;
                    if (!row) return null;
                    return (
                      <Box className={classes.tooltip}>
                        <Text fw={700} size="sm" mb={4}>
                          {monthLabel(row.month)}
                          {String(label).includes(t("so far")) ? t(" (so far)") : ""}
                        </Text>
                        <TooltipRow color="var(--mantine-color-forest-6)" label={t("Revenue")} value={formatMoney(row.revenue)} />
                        <TooltipRow color="var(--mantine-color-tangerine-6)" label={t("Spent on stock")} value={formatMoney(row.spend)} />
                        <TooltipRow label={t("Profit")} value={formatMoney(row.profit)} strong />
                        <TooltipRow label={t("Paid orders")} value={String(row.orders)} />
                      </Box>
                    );
                  },
                }}
              />
            ) : (
              <Table.ScrollContainer minWidth={520}>
                <Table striped>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>{t("Month")}</Table.Th>
                      <Table.Th ta="right">{t("Revenue")}</Table.Th>
                      <Table.Th ta="right">{t("Spent on stock")}</Table.Th>
                      <Table.Th ta="right">{t("Profit")}</Table.Th>
                      <Table.Th ta="right">{t("Paid orders")}</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {months.map((m) => (
                      <Table.Tr key={m.month}>
                        <Table.Td>{monthLabel(m.month)}</Table.Td>
                        <Table.Td ta="right">{formatMoney(m.revenue)}</Table.Td>
                        <Table.Td ta="right">{formatMoney(m.spend)}</Table.Td>
                        <Table.Td ta="right" fw={650}>
                          {formatMoney(m.profit)}
                        </Table.Td>
                        <Table.Td ta="right">{m.orders}</Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </Table.ScrollContainer>
            )}
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 6, lg: 4 }}>
          <Card title={t("Sales by aisle")} hint={t("Where the revenue comes from")}>
            <MeterList items={data.categories} color={REVENUE} unit={(s) => t("{0} items", s.count)} />
          </Card>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 6, lg: 4 }}>
          <Card title={t("Spending by supplier")} hint={t("Cost of stock received")}>
            <MeterList items={data.suppliers} color={SPEND} unit={(s) => `${s.count} ${plural(s.count, "delivery", "deliveries")}`} />
          </Card>
        </Grid.Col>
        <Grid.Col span={{ base: 12, lg: 4 }}>
          <Card title={t("Busiest days")} hint={t("Average takings per weekday")}>
            <BarChart
              h={200}
              data={data.weekdays.map((d) => ({ ...d, name: tr(d.name) }))}
              dataKey="name"
              series={[{ name: "value", label: t("Average takings"), color: REVENUE }]}
              gridAxis="y"
              tickLine="none"
              valueFormatter={(v) => formatMoney(v)}
              yAxisProps={{ tickFormatter: shortMoney, width: 48 }}
              barProps={{ radius: [4, 4, 0, 0] }}
              maxBarWidth={26}
            />
            <Group mt="md" gap="lg">
              {data.paymentMethods.map((m) => (
                <div key={m.name}>
                  <Text size="xs" c="dimmed" fw={600}>
                    {t("Paid by {0}", tr(m.name).toLowerCase())}
                  </Text>
                  <Text fw={650}>
                    {m.count} <Text span size="sm" c="dimmed">{t("orders")}</Text>
                  </Text>
                </div>
              ))}
            </Group>
          </Card>
        </Grid.Col>

        <Grid.Col span={12}>
          <Card title={t("Orders by status")} hint={t("Everything placed in {0}, paid or not", cur)}>
            <Group gap="sm">
              {data.statuses.map((s) => (
                <Box key={s.name} className={classes.status}>
                  <Text size="xs" c="dimmed" fw={650}>
                    {STATUS_LABEL[s.name] ?? s.name}
                  </Text>
                  <Text fw={700} fz={22} className="price">
                    {s.count}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {formatMoney(s.value)}
                  </Text>
                </Box>
              ))}
              {data.statuses.length === 0 && (
                <Text size="sm" c="dimmed">
                  {t("No orders yet.")}
                </Text>
              )}
            </Group>
          </Card>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}

function TooltipRow({ color, label, value, strong }: { color?: string; label: string; value: string; strong?: boolean }) {
  return (
    <Group gap={8} justify="space-between" wrap="nowrap" miw={190}>
      <Group gap={6} wrap="nowrap">
        {color ? <span className={classes.swatch} style={{ background: color }} /> : <span className={classes.swatch} />}
        <Text size="sm" c={strong ? undefined : "dimmed"} fw={strong ? 650 : 400}>
          {label}
        </Text>
      </Group>
      <Text size="sm" fw={650}>
        {value}
      </Text>
    </Group>
  );
}

/** Back-office analytics: earnings, stock spending and profit for a month against the month before. */
export function AnalyticsPage() {
  const options = useMemo(() => lastMonths(12), []);
  const [month, setMonth] = useState(options[0].value);
  const { data, isLoading, isError, isFetching } = useStats(month === options[0].value ? undefined : month);

  return (
    <Container size="xl" px={0}>
      <PageHeader
        eyebrow={t("Analytics")}
        title={
          <>
            {t("How the shop is")}{" "}<em>{t("doing")}</em>
          </>
        }
        actions={
          <Group gap="sm">
            <ExportButton
              disabled={!data}
              onClick={() => {
                if (!data) return;
                downloadCsv(
                  `analytics-${data.month}`,
                  [t("Section"), t("Name"), t("Revenue"), t("Spend"), t("Profit"), t("Count")],
                  [
                    ...data.months.map((m) => ["Month", m.month, m.revenue, m.spend, m.profit, m.orders]),
                    ...data.topProducts.map((p) => ["Best seller", p.name, p.revenue, null, null, p.quantity]),
                    ...data.categories.map((c) => [t("Aisle"), tr(c.name), c.value, null, null, c.count]),
                    ...data.suppliers.map((c) => [t("Supplier"), tr(c.name), null, c.value, null, c.count]),
                  ],
                );
              }}
            />
            <ThemeIcon variant="light" color="forest" radius="xl" size={36} opacity={isFetching ? 1 : 0}>
              <IconChartLine size={18} />
            </ThemeIcon>
            <Select
              aria-label={t("Month")}
              data={options}
              value={month}
              onChange={(v) => v && setMonth(v)}
              allowDeselect={false}
              radius="xl"
              w={230}
              data-testid="analytics-month"
            />
          </Group>
        }
      />
      {isError ? (
        <Alert color="red" title={t("Could not load the numbers")}>
          {t("The analytics service did not answer. Try again in a moment.")}
        </Alert>
      ) : isLoading || !data ? (
        <Stack gap="lg">
          <SimpleGrid cols={{ base: 1, xs: 2, lg: 3 }} spacing="lg">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} h={140} radius="xl" />
            ))}
          </SimpleGrid>
          <Skeleton h={360} radius="xl" />
        </Stack>
      ) : (
        <Overview data={data} />
      )}
    </Container>
  );
}
