import { t, plural, tr } from "@/i18n";
import {
  ActionIcon,
  Alert,
  Badge,
  Anchor,
  Box,
  Button,
  Container,
  Divider,
  Grid,
  Group,
  Progress,
  Skeleton,
  Stack,
  Table,
  Text,
} from "@mantine/core";
import { IconArrowLeft, IconArrowRight, IconFlame, IconLock, IconMinus, IconPlus, IconTrash } from "@tabler/icons-react";
import { Link, useNavigate } from "react-router-dom";
import { useCart, useRemoveCartItem, useUpdateCartItem } from "@/api/cart";
import { formatMoney } from "@/lib/format";
import { dealBreakdown } from "@/lib/deals";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/layout/EmptyState";
import { Thumb } from "@/components/layout/Thumb";
import basket from "@/assets/art/strawberries.svg";

// mirrors CheckoutService; the checkout quote is what is actually charged
const DELIVERY_FEE = 3.99;
const FREE_DELIVERY_FROM = 35;

export function CartPage() {
  const { data: cart, isLoading, isError } = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <Container size="xl" py={48}>
        <Skeleton h={48} w={300} mb={32} />
        <Skeleton h={320} radius={28} />
      </Container>
    );
  }

  if (isError) {
    return (
      <Container size="md" py={48}>
        <Alert color="red" radius="lg">
          {t("Couldn't load your basket.")}
        </Alert>
      </Container>
    );
  }

  const items = cart?.items ?? [];
  const toFree = Math.max(0, FREE_DELIVERY_FROM - (cart?.total ?? 0));

  if (items.length === 0) {
    return (
      <Container size="md">
        <EmptyState
          art={basket}
          title={t("Your basket is empty")}
          text={t("The shelves are full of good things. Add a few and they will wait for you here.")}
          action={
            <Button component={Link} to="/" size="lg" color="tangerine">
              {t("Start shopping")}
            </Button>
          }
        />
      </Container>
    );
  }

  const busy = updateItem.isPending || removeItem.isPending;
  const units = items.reduce((n, i) => n + i.quantity, 0);
  const setQty = (id: number, current: number, quantity: number) => {
    if (quantity >= 1 && quantity !== current) updateItem.mutate({ id, body: { quantity } });
  };

  return (
    <Container size="xl" py={48}>
      <PageHeader
        eyebrow={t("Your basket")}
        title={<>{t("Almost")}{" "}<em>{t("yours")}</em></>}
        subtitle={t("{0} {1} ready for checkout", units, plural(units, "item", "items"))}
      />

      <Grid gap="xl" align="flex-start">
        <Grid.Col span={{ base: 12, md: 8 }}>
          <Box className="surface" p={{ base: "sm", md: "lg" }}>
            <Table.ScrollContainer minWidth={560}>
              <Table verticalSpacing="md">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th w={72} />
                    <Table.Th>{t("Product")}</Table.Th>
                    <Table.Th>{t("Price")}</Table.Th>
                    <Table.Th>{t("Quantity")}</Table.Th>
                    <Table.Th ta="right">{t("Total")}</Table.Th>
                    <Table.Th w={44} />
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {items.map((item) => (
                    <Table.Tr key={item.id}>
                      <Table.Td>
                        <Link to={`/product/${item.productId}`} aria-label={tr(item.productName)}>
                          <Thumb src={item.imageUrl} alt="" />
                        </Link>
                      </Table.Td>
                      <Table.Td>
                        <Text fw={650}>{tr(item.productName)}</Text>
                        {dealBreakdown(item) && (
                          <Badge mt={4} size="sm" variant="light" color="tangerine" leftSection={<IconFlame size={11} />} style={{ textTransform: "none" }}>
                            {dealBreakdown(item)}
                          </Badge>
                        )}
                      </Table.Td>
                      <Table.Td c="dimmed">
                        {item.dealPrice != null ? (
                          <>
                            <Text component="span" c="tangerine.8" fw={650} fz="sm">
                              {formatMoney(item.dealPrice)}
                            </Text>{" "}
                            <Text component="s" fz="xs" c="dimmed">
                              {formatMoney(item.unitPrice)}
                            </Text>
                          </>
                        ) : (
                          formatMoney(item.unitPrice)
                        )}
                      </Table.Td>
                      <Table.Td>
                        <Group gap={2} wrap="nowrap" style={{ border: "1px solid var(--mantine-color-default-border)", borderRadius: 999, width: "fit-content", padding: 2 }}>
                          <ActionIcon
                            variant="subtle"
                            color="ink"
                            radius="xl"
                            aria-label={t("One less {0}", tr(item.productName))}
                            disabled={busy || item.quantity <= 1}
                            onClick={() => setQty(item.id, item.quantity, item.quantity - 1)}
                          >
                            <IconMinus size={15} />
                          </ActionIcon>
                          <Text w={28} ta="center" fw={700} fz="sm">
                            {item.quantity}
                          </Text>
                          <ActionIcon
                            variant="subtle"
                            color="ink"
                            radius="xl"
                            aria-label={t("One more {0}", tr(item.productName))}
                            disabled={busy}
                            onClick={() => setQty(item.id, item.quantity, item.quantity + 1)}
                          >
                            <IconPlus size={15} />
                          </ActionIcon>
                        </Group>
                      </Table.Td>
                      <Table.Td ta="right" className="price" fz="lg">
                        {formatMoney(item.lineTotal)}
                      </Table.Td>
                      <Table.Td>
                        <ActionIcon
                          color="red"
                          variant="subtle"
                          radius="xl"
                          aria-label={t("Remove {0}", tr(item.productName))}
                          disabled={busy}
                          onClick={() => removeItem.mutate(item.id)}
                        >
                          <IconTrash size={18} />
                        </ActionIcon>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          </Box>
          <Anchor component={Link} to="/" mt="lg" display="inline-flex" style={{ alignItems: "center", gap: 6 }} fw={600}>
            <IconArrowLeft size={16} />{" "}{t("Keep shopping")}
          </Anchor>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 4 }}>
          <Box className="surface" p="xl">
            <Text fw={700} fz="lg" mb="md">
              {t("Order summary")}
            </Text>
            <Stack gap={10}>
              <Group justify="space-between">
                <Text c="dimmed">{t("Items ({0})", units)}</Text>
                <Text fw={600}>{formatMoney(cart?.total ?? 0)}</Text>
              </Group>
              <Group justify="space-between">
                <Text c="dimmed">{t("Delivery")}</Text>
                <Text fw={600} c={toFree > 0 ? undefined : "forest.7"}>
                  {toFree > 0 ? formatMoney(DELIVERY_FEE) : t("Free")}
                </Text>
              </Group>
            </Stack>
            <Box mt="md" data-testid="free-delivery">
              <Progress value={Math.min(100, (100 * (cart?.total ?? 0)) / FREE_DELIVERY_FROM)} color={toFree > 0 ? "tangerine" : "forest"} size="md" radius="xl" />
              <Text fz="xs" mt={6} c={toFree > 0 ? "dimmed" : "forest.7"} fw={toFree > 0 ? 400 : 650}>
                {toFree > 0 ? t("Add {0} more for free delivery", formatMoney(toFree)) : t("You've got free delivery")}
              </Text>
            </Box>
            <Divider my="lg" />
            <Text className="price" fz={30} c="var(--brand-text)" data-testid="cart-total">
              {t("Total: {0}", formatMoney(cart?.total ?? 0))}
            </Text>
            <Button
              size="lg"
              color="tangerine"
              fullWidth
              mt="lg"
              rightSection={<IconArrowRight size={18} />}
              data-testid="checkout-button"
              disabled={items.length === 0}
              onClick={() => navigate("/checkout")}
            >
              {t("Checkout")}
            </Button>
            <Group gap={6} justify="center" mt="md" c="dimmed">
              <IconLock size={14} />
              <Text fz="xs">{t("Simulated payment, no real charge")}</Text>
            </Group>
          </Box>
        </Grid.Col>
      </Grid>
    </Container>
  );
}
