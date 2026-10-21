import { Card, Container, Grid, Group, Loader, Text, ThemeIcon, Title } from "@mantine/core";
import {
  IconBox,
  IconCategory,
  IconClipboardList,
  IconTruck,
} from "@tabler/icons-react";
import type { ReactNode } from "react";
import { useCategories, useProducts, useVendors } from "@/api/catalog";
import { useAllOrders } from "@/api/orders";
import { useAuth } from "@/auth/AuthContext";

function StatCard({
  label,
  value,
  icon,
  loading,
}: {
  label: string;
  value: number | undefined;
  icon: ReactNode;
  loading?: boolean;
}) {
  return (
    <Card withBorder radius="md" padding="lg">
      <Group>
        <ThemeIcon size="xl" radius="md" variant="light">
          {icon}
        </ThemeIcon>
        <div>
          <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
            {label}
          </Text>
          {loading ? <Loader size="sm" mt={4} /> : <Text fw={700} size="xl">{value ?? 0}</Text>}
        </div>
      </Group>
    </Card>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const products = useProducts({}, 0, 1);
  const categories = useCategories();
  const vendors = useVendors();
  const orders = useAllOrders(null, 0, 1);

  return (
    <Container size="lg" py="md">
      <Title order={2} mb={4}>
        Dashboard
      </Title>
      <Text c="dimmed" mb="lg">
        Welcome back, {user?.firstName || user?.email}.
      </Text>

      <Grid gap="md">
        <Grid.Col span={{ base: 12, xs: 6, md: 3 }}>
          <StatCard
            label="Products"
            value={products.data?.totalElements}
            loading={products.isLoading}
            icon={<IconBox />}
          />
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 6, md: 3 }}>
          <StatCard
            label="Categories"
            value={categories.data?.length}
            loading={categories.isLoading}
            icon={<IconCategory />}
          />
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 6, md: 3 }}>
          <StatCard
            label="Vendors"
            value={vendors.data?.length}
            loading={vendors.isLoading}
            icon={<IconTruck />}
          />
        </Grid.Col>
        <Grid.Col span={{ base: 12, xs: 6, md: 3 }}>
          <StatCard
            label="Orders"
            value={orders.data?.totalElements}
            loading={orders.isLoading}
            icon={<IconClipboardList />}
          />
        </Grid.Col>
      </Grid>
    </Container>
  );
}
