import { t, tr } from "@/i18n";
import { Anchor, Box, Button, Container, Grid, Group, Skeleton, Stack, Text, ThemeIcon, Title } from "@mantine/core";
import { IconAlertTriangle, IconArrowRight, IconBox, IconChartBar, IconCategory, IconClipboardList, IconTruck } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useCategories, useProducts, useVendors } from "@/api/catalog";
import { useAllOrders } from "@/api/orders";
import { useStats } from "@/api/stats";
import { useAuth } from "@/auth/AuthContext";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { Thumb } from "@/components/layout/Thumb";
import { formatDate, formatMoney } from "@/lib/format";
import { LOW_STOCK } from "@/features/storefront/ProductCard";

/** This month's takings at a glance, with a way into the full analytics. */
function SalesTeaser() {
  const { data, isLoading } = useStats();
  const figure = (label: string, value: number, change: number | null) => (
    <div>
      <Text size="xs" c="dimmed" fw={650} tt="uppercase" lts="0.08em">
        {label}
      </Text>
      <Group gap={8} align="baseline">
        <Text className="price" fz={26}>
          {formatMoney(value)}
        </Text>
        {change !== null && (
          <Text size="sm" fw={650} c={change >= 0 ? "forest.7" : "red.7"}>
            {change >= 0 ? "▲" : "▼"} {Math.abs(change).toFixed(1)}%
          </Text>
        )}
      </Group>
    </div>
  );
  return (
    <Box className="surface" p="lg">
      <Group justify="space-between" align="center" gap="lg">
        <Group gap="md" wrap="nowrap">
          <ThemeIcon size={44} radius="xl" variant="light" color="forest">
            <IconChartBar size={22} />
          </ThemeIcon>
          <div>
            <Title order={3} fz={20}>
              {t("Sales this month")}
            </Title>
            <Text size="sm" c="dimmed">
              {t("Compared with the same days last month")}
            </Text>
          </div>
        </Group>
        {isLoading || !data ? (
          <Skeleton h={48} w={420} radius="md" />
        ) : (
          <Group gap={36}>
            {figure(t("Revenue"), data.revenue.current, data.revenue.change)}
            {figure(t("Spent on stock"), data.spend.current, null)}
            {figure(t("Profit"), data.profit.current, data.profit.change)}
          </Group>
        )}
        <Button component={Link} to="/staff/analytics" variant="light" rightSection={<IconArrowRight size={16} />}>
          {t("Open analytics")}
        </Button>
      </Group>
    </Box>
  );
}

function StatCard({
  label,
  value,
  icon,
  color,
  loading,
}: {
  label: string;
  value: number | undefined;
  icon: ReactNode;
  color: string;
  loading?: boolean;
}) {
  return (
    <Box className="surface" p="lg">
      <Group justify="space-between" align="flex-start">
        <div>
          <Text size="xs" c="dimmed" tt="uppercase" fw={700} style={{ letterSpacing: "0.08em" }}>
            {label}
          </Text>
          {loading ? (
            <Skeleton h={36} w={60} mt={8} />
          ) : (
            <Text className="price" fz={40} lh={1.1} mt={4}>
              {value ?? 0}
            </Text>
          )}
        </div>
        <ThemeIcon size={48} radius="xl" variant="light" color={color}>
          {icon}
        </ThemeIcon>
      </Group>
    </Box>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const products = useProducts({}, 0, 100);
  const categories = useCategories();
  const vendors = useVendors();
  const orders = useAllOrders(null, 0, 6);
  const lowStock = (products.data?.content ?? [])
    .filter((p) => p.status === "ACTIVE" && p.availableQuantity <= LOW_STOCK)
    .sort((a, b) => a.availableQuantity - b.availableQuantity)
    .slice(0, 6);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? t("Good morning") : hour < 18 ? t("Good afternoon") : t("Good evening");

  return (
    <Container size="xl" py="md">
      <Box
        p={{ base: "xl", md: 40 }}
        mb="xl"
        style={{
          borderRadius: 32,
          color: "#fff",
          background:
            "radial-gradient(circle at 90% 0%, rgba(249,123,23,0.45), transparent 40%), var(--mantine-color-forest-8)",
        }}
      >
        <span className="eyebrow" style={{ color: "var(--mantine-color-tangerine-3)" }}>
          {user?.role === "ADMIN" ? t("Admin") : t("Staff")}{" "}{t("dashboard")}
        </span>
        <Title order={1} c="#fff" fz={{ base: 34, md: 46 }} mt={8}>
          {greeting}, <em>{user?.firstName || t("team")}</em>
        </Title>
        <Text c="#cfe0d5" mt={8}>
          {t("Here is how the shop looks right now.")}
        </Text>
      </Box>

      <Grid gap="lg">
        <Grid.Col span={{ base: 12, xs: 6, md: 3 }}>
          <StatCard label={t("Products")} color="forest" value={products.data?.totalElements} loading={products.isLoading} icon={<IconBox />} />
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 6, md: 3 }}>
          <StatCard label={t("Categories")} color="tangerine" value={categories.data?.length} loading={categories.isLoading} icon={<IconCategory />} />
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 6, md: 3 }}>
          <StatCard label={t("Vendors")} color="cyan" value={vendors.data?.length} loading={vendors.isLoading} icon={<IconTruck />} />
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 6, md: 3 }}>
          <StatCard label={t("Orders")} color="berry" value={orders.data?.totalElements} loading={orders.isLoading} icon={<IconClipboardList />} />
        </Grid.Col>

        <Grid.Col span={12}>
          <SalesTeaser />
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 7 }}>
          <Box className="surface" p="xl" h="100%">
            <Group justify="space-between" mb="md">
              <Text fw={700} fz="lg">
                {t("Latest orders")}
              </Text>
              <Anchor component={Link} to="/staff/orders" fz="sm" fw={600}>
                {t("All orders")}
              </Anchor>
            </Group>
            {orders.isLoading && <Skeleton h={200} radius="lg" />}
            {orders.data && orders.data.content.length === 0 && <Text c="dimmed">{t("No orders yet.")}</Text>}
            <Stack gap={0}>
              {orders.data?.content.map((o) => (
                <Group key={o.id} justify="space-between" py="sm" style={{ borderTop: "1px solid var(--mantine-color-default-border)" }}>
                  <div>
                    <Text fw={650}>{t("Order #{0}", o.id)}</Text>
                    <Text fz="xs" c="dimmed">
                      {t("{0} · {1} products", formatDate(o.createdAt), o.items.length)}
                    </Text>
                  </div>
                  <Group gap="md">
                    <OrderStatusBadge status={o.status} size="sm" />
                    <Text fw={700} w={84} ta="right">
                      {formatMoney(o.totalPrice)}
                    </Text>
                  </Group>
                </Group>
              ))}
            </Stack>
          </Box>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 5 }}>
          <Box className="surface" p="xl" h="100%">
            <Group justify="space-between" mb="md">
              <Group gap="xs">
                <IconAlertTriangle size={18} color="var(--mantine-color-berry-6)" />
                <Text fw={700} fz="lg">
                  {t("Running low")}
                </Text>
              </Group>
              <Anchor component={Link} to="/staff/batches" fz="sm" fw={600}>
                {t("Restock")}
              </Anchor>
            </Group>
            {products.isLoading && <Skeleton h={200} radius="lg" />}
            {products.data && lowStock.length === 0 && <Text c="dimmed">{t("Every shelf is well stocked.")}</Text>}
            <Stack gap="sm">
              {lowStock.map((p) => (
                <Group key={p.id} wrap="nowrap" gap="sm">
                  <Thumb src={p.imageUrl} alt="" size={44} />
                  <Text fw={600} fz="sm" style={{ flex: 1 }} truncate>
                    {tr(p.name)}
                  </Text>
                  <Text fz="sm" fw={700} c={p.availableQuantity === 0 ? "red.7" : "berry.7"}>
                    {p.availableQuantity === 0 ? t("Sold out") : t("{0} left", p.availableQuantity)}
                  </Text>
                </Group>
              ))}
            </Stack>
          </Box>
        </Grid.Col>
      </Grid>
    </Container>
  );
}
