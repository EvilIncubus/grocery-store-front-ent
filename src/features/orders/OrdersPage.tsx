import { useState } from "react";
import { Alert, Avatar, Box, Button, Container, Group, Pagination, Skeleton, Stack, Text } from "@mantine/core";
import { IconChevronRight } from "@tabler/icons-react";
import { Link } from "react-router-dom";
import { useMyOrders } from "@/api/orders";
import { OrderStatusBadge } from "@/components/OrderStatusBadge";
import { formatDate, formatMoney } from "@/lib/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/layout/EmptyState";
import { ProductImage } from "@/features/storefront/ProductImage";
import emptyArt from "@/assets/art/coffee.svg";

export function OrdersPage() {
  const [page, setPage] = useState(0);
  const { data, isLoading, isError } = useMyOrders(page);

  if (isLoading) {
    return (
      <Container size="lg" py={48}>
        <Skeleton h={48} w={260} mb={32} />
        <Stack>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} h={96} radius={24} />
          ))}
        </Stack>
      </Container>
    );
  }

  if (isError) {
    return (
      <Container size="md" py={48}>
        <Alert color="red" radius="lg">
          Couldn&apos;t load your orders.
        </Alert>
      </Container>
    );
  }

  const orders = data?.content ?? [];

  if (orders.length === 0) {
    return (
      <Container size="md">
        <EmptyState
          art={emptyArt}
          title="No orders yet"
          text="When you place an order it will show up here, with its status from payment to delivery."
          action={
            <Button component={Link} to="/" size="lg" color="tangerine">
              Start shopping
            </Button>
          }
        />
      </Container>
    );
  }

  return (
    <Container size="lg" py={48}>
      <PageHeader eyebrow="Your account" title={<>My <em>orders</em></>} subtitle={`${data?.totalElements ?? orders.length} ${(data?.totalElements ?? orders.length) === 1 ? "order" : "orders"} so far`} />

      <Stack gap="md">
        {orders.map((o, i) => (
          <Box
            key={o.id}
            component={Link}
            to={`/orders/${o.id}`}
            className="surface rise"
            p="lg"
            style={{ textDecoration: "none", color: "inherit", animationDelay: `${i * 40}ms`, display: "block" }}
          >
            <Group justify="space-between" wrap="nowrap">
              <Group gap="lg" wrap="nowrap">
                <Avatar.Group spacing="md">
                  {o.items.slice(0, 3).map((item) => (
                    <Avatar key={item.productId} size={52} radius="lg" style={{ border: "3px solid #fff" }}>
                      <ProductImage src={item.imageUrl} alt="" />
                    </Avatar>
                  ))}
                  {o.items.length > 3 && (
                    <Avatar size={52} radius="lg" color="forest" style={{ border: "3px solid #fff" }}>
                      +{o.items.length - 3}
                    </Avatar>
                  )}
                </Avatar.Group>
                <div>
                  <Text fw={700} fz="lg">
                    Order #{o.id}
                  </Text>
                  <Text fz="sm" c="dimmed">
                    {formatDate(o.createdAt)} · {o.items.length} {o.items.length === 1 ? "product" : "products"}
                  </Text>
                </div>
              </Group>
              <Group gap="lg" wrap="nowrap">
                <OrderStatusBadge status={o.status} />
                <Text className="price" fz={22} c="forest.9" visibleFrom="sm">
                  {formatMoney(o.totalPrice)}
                </Text>
                <IconChevronRight size={20} color="var(--mantine-color-dimmed)" />
              </Group>
            </Group>
          </Box>
        ))}
      </Stack>

      {data && data.totalPages > 1 && (
        <Group justify="center" mt="xl">
          <Pagination total={data.totalPages} value={page + 1} onChange={(v) => setPage(v - 1)} />
        </Group>
      )}
    </Container>
  );
}
