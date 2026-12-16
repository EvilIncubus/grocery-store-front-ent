import { Anchor, Box, Container, Grid, Group, Skeleton, Stack, Text, ThemeIcon, Title } from "@mantine/core";
import { IconAlertTriangle, IconBox, IconCategory, IconClipboardList, IconTruck } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useCategories, useProducts, useVendors } from "@/api/catalog";
import { useAllOrders } from "@/api/orders";
import { useAuth } from "@/auth/AuthContext";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { Thumb } from "@/components/layout/Thumb";
import { formatDate, formatMoney } from "@/lib/format";
import { LOW_STOCK } from "@/features/storefront/ProductCard";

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
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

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
          {user?.role === "ADMIN" ? "Admin" : "Staff"} dashboard
        </span>
        <Title order={1} c="#fff" fz={{ base: 34, md: 46 }} mt={8}>
          {greeting}, <em>{user?.firstName || "team"}</em>
        </Title>
        <Text c="#cfe0d5" mt={8}>
          Here is how the shop looks right now.
        </Text>
      </Box>

      <Grid gap="lg">
        <Grid.Col span={{ base: 12, xs: 6, md: 3 }}>
          <StatCard label="Products" color="forest" value={products.data?.totalElements} loading={products.isLoading} icon={<IconBox />} />
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 6, md: 3 }}>
          <StatCard label="Categories" color="tangerine" value={categories.data?.length} loading={categories.isLoading} icon={<IconCategory />} />
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 6, md: 3 }}>
          <StatCard label="Vendors" color="cyan" value={vendors.data?.length} loading={vendors.isLoading} icon={<IconTruck />} />
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 6, md: 3 }}>
          <StatCard label="Orders" color="berry" value={orders.data?.totalElements} loading={orders.isLoading} icon={<IconClipboardList />} />
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 7 }}>
          <Box className="surface" p="xl" h="100%">
            <Group justify="space-between" mb="md">
              <Text fw={700} fz="lg">
                Latest orders
              </Text>
              <Anchor component={Link} to="/staff/orders" fz="sm" fw={600}>
                All orders
              </Anchor>
            </Group>
            {orders.isLoading && <Skeleton h={200} radius="lg" />}
            {orders.data && orders.data.content.length === 0 && <Text c="dimmed">No orders yet.</Text>}
            <Stack gap={0}>
              {orders.data?.content.map((o) => (
                <Group key={o.id} justify="space-between" py="sm" style={{ borderTop: "1px solid var(--mantine-color-default-border)" }}>
                  <div>
                    <Text fw={650}>Order #{o.id}</Text>
                    <Text fz="xs" c="dimmed">
                      {formatDate(o.createdAt)} · {o.items.length} products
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
                  Running low
                </Text>
              </Group>
              <Anchor component={Link} to="/staff/batches" fz="sm" fw={600}>
                Restock
              </Anchor>
            </Group>
            {products.isLoading && <Skeleton h={200} radius="lg" />}
            {products.data && lowStock.length === 0 && <Text c="dimmed">Every shelf is well stocked.</Text>}
            <Stack gap="sm">
              {lowStock.map((p) => (
                <Group key={p.id} wrap="nowrap" gap="sm">
                  <Thumb src={p.imageUrl} alt="" size={44} />
                  <Text fw={600} fz="sm" style={{ flex: 1 }} truncate>
                    {p.name}
                  </Text>
                  <Text fz="sm" fw={700} c={p.availableQuantity === 0 ? "red.7" : "berry.7"}>
                    {p.availableQuantity === 0 ? "Sold out" : `${p.availableQuantity} left`}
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
