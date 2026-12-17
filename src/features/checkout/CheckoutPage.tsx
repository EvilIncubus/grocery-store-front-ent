import { t, tr } from "@/i18n";
import { useEffect, useState } from "react";
import {
  Alert,
  Badge,
  Box,
  Button,
  Container,
  Divider,
  Grid,
  Group,
  Radio,
  Skeleton,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
} from "@mantine/core";
import { IconArrowRight, IconMapPin, IconPlus, IconTicket } from "@tabler/icons-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/layout/EmptyState";
import { Thumb } from "@/components/layout/Thumb";
import basketArt from "@/assets/art/strawberries.svg";
import { useDisclosure } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import { Link, useNavigate } from "react-router-dom";
import type { AddressRequest, DeliverySlot } from "@/types";
import { apiMessage, useDeliverySlots, useQuote } from "@/api/shop";
import { DeliverySlots } from "./DeliverySlots";
import { useCart } from "@/api/cart";
import { useAddresses, useCreateAddress } from "@/api/addresses";
import { useCreateOrder } from "@/api/orders";
import { AddressFormModal } from "@/features/profile/AddressFormModal";
import { formatMoney } from "@/lib/format";
import { dealBreakdown } from "@/lib/deals";

export function CheckoutPage() {
  const { data: cart, isLoading: cartLoading } = useCart();
  const { data: addresses, isLoading: addrLoading } = useAddresses();
  const createAddress = useCreateAddress();
  const createOrder = useCreateOrder();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [opened, { open, close }] = useDisclosure(false);
  const { data: slots } = useDeliverySlots();
  const [slot, setSlot] = useState<DeliverySlot | null>(null);
  const [codeInput, setCodeInput] = useState("");
  const [promo, setPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const quote = useQuote(promo, cart?.total ?? 0);

  // the earliest free window starts selected
  useEffect(() => {
    if (!slot && slots) {
      setSlot(slots.find((s) => s.available > 0) ?? null);
    }
  }, [slots, slot]);

  // a code that stops applying (basket shrank, code switched off) is dropped with its reason
  useEffect(() => {
    if (promo && quote.isError) {
      setPromoError(apiMessage(quote.error) ?? t("This promo code is not valid"));
      setPromo(null);
    }
  }, [promo, quote.isError, quote.error]);

  const applyPromo = () => {
    const code = codeInput.trim().toUpperCase();
    setPromoError(null);
    setPromo(code || null);
  };

  // Default the address selection to the first one available.
  useEffect(() => {
    if (!selected && addresses && addresses.length > 0) {
      setSelected(String(addresses[0].id));
    }
  }, [addresses, selected]);

  if (cartLoading || addrLoading) {
    return (
      <Container size="xl" py={48}>
        <Skeleton h={48} w={300} mb={32} />
        <Skeleton h={320} radius={28} />
      </Container>
    );
  }

  const items = cart?.items ?? [];

  if (items.length === 0) {
    return (
      <Container size="md">
        <EmptyState
          art={basketArt}
          title={t("Nothing to check out yet")}
          text={t("Your basket is empty. Add something tasty first.")}
          action={
            <Button component={Link} to="/" size="lg" color="tangerine">
              {t("Back to the shop")}
            </Button>
          }
        />
      </Container>
    );
  }

  const handleAddAddress = async (body: AddressRequest) => {
    const created = await createAddress.mutateAsync(body);
    setSelected(String(created.id));
  };

  const placeOrder = () => {
    if (!selected) {
      setError(t("Please choose a delivery address."));
      return;
    }
    setError(null);
    createOrder.mutate(
      {
        addressId: Number(selected),
        deliveryDate: slot?.date,
        deliverySlot: slot?.slot,
        promoCode: quote.data?.promoCode ?? undefined,
      },
      {
        onSuccess: (order) => navigate(`/pay/${order.id}`),
        onError: (e) => {
          const res = (e as { response?: { status?: number; data?: { message?: string } } })
            ?.response;
          setError(
            res?.status === 409
              ? res.data?.message ?? t("An item in your cart is no longer available.")
              : t("Couldn't place the order. Please try again."),
          );
        },
      },
    );
  };

  return (
    <Container size="xl" py={48}>
      <PageHeader eyebrow={t("Checkout")} title={<>{t("Where should it")}{" "}<em>{t("go?")}</em></>} subtitle={t("Step 1 of 2: delivery address and review")} />

      {error && (
        <Alert color="red" radius="lg" mb="lg">
          {error}
        </Alert>
      )}

      <Grid gap="xl" align="flex-start">
        <Grid.Col span={{ base: 12, md: 7 }}>
          <Box className="surface" p="xl">
            <Group justify="space-between" mb="lg">
              <Group gap="sm">
                <ThemeIcon size={40} radius="xl" color="forest" variant="light">
                  <IconMapPin size={20} />
                </ThemeIcon>
                <Text fw={700} fz="lg">
                  {t("Delivery address")}
                </Text>
              </Group>
              <Button variant="light" leftSection={<IconPlus size={16} />} onClick={open} data-testid="add-address">
                {t("Add new")}
              </Button>
            </Group>

            {addresses && addresses.length === 0 ? (
              <Text c="dimmed" size="sm">
                {t("No addresses yet. Add one to continue.")}
              </Text>
            ) : (
              <Radio.Group value={selected} onChange={setSelected}>
                <Stack gap="sm">
                  {addresses?.map((a) => (
                    <Radio.Card key={a.id} value={String(a.id)} radius="lg" p="md" style={{ borderWidth: 1.5 }}>
                      <Group wrap="nowrap" align="flex-start">
                        <Radio.Indicator />
                        <div>
                          <Text fw={650}>
                            {a.street} {a.houseNumber}
                            {a.apartment ? t(", apt {0}", a.apartment) : ""}
                          </Text>
                          <Text fz="sm" c="dimmed">
                            {a.city} {a.postalCode}
                          </Text>
                        </div>
                      </Group>
                    </Radio.Card>
                  ))}
                </Stack>
              </Radio.Group>
            )}
          </Box>
          {slots && <DeliverySlots slots={slots} value={slot} onChange={setSlot} />}
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 5 }}>
          <Box className="surface" p="xl">
            <Text fw={700} fz="lg" mb="md">
              {t("Your order")}
            </Text>
            <Stack gap="sm">
              {items.map((item) => (
                <Group key={item.id} wrap="nowrap" gap="sm">
                  <Thumb src={item.imageUrl} alt="" size={48} />
                  <Box style={{ flex: 1, minWidth: 0 }}>
                    <Text fw={600} fz="sm" truncate>
                      {tr(item.productName)}
                    </Text>
                    <Text fz="xs" c={item.dealQuantity ? "tangerine.8" : "dimmed"}>
                      {dealBreakdown(item) ?? `${item.quantity} × ${formatMoney(item.unitPrice)}`}
                    </Text>
                  </Box>
                  <Text fw={650} fz="sm">
                    {formatMoney(item.lineTotal)}
                  </Text>
                </Group>
              ))}
            </Stack>
            <Divider my="lg" />
            <Group gap="xs" align="flex-start" wrap="nowrap">
              <TextInput
                placeholder={t("Promo code")}
                aria-label={t("Promo code")}
                value={codeInput}
                error={promoError}
                leftSection={<IconTicket size={16} />}
                onChange={(e) => setCodeInput(e.currentTarget.value)}
                onKeyDown={(e) => e.key === "Enter" && applyPromo()}
                style={{ flex: 1 }}
              />
              <Button variant="light" onClick={applyPromo} disabled={!codeInput.trim()}>
                {t("Apply")}
              </Button>
            </Group>
            {quote.data?.promoCode && (
              <Group justify="space-between" mt="xs">
                <Badge variant="light" color="forest" size="lg">
                  {quote.data.promoCode} · {quote.data.promoDescription}
                </Badge>
                <Button
                  variant="subtle"
                  color="gray"
                  size="compact-xs"
                  onClick={() => {
                    setPromo(null);
                    setCodeInput("");
                  }}
                >
                  {t("Remove")}
                </Button>
              </Group>
            )}
            <Stack gap={6} mt="md">
              <Group justify="space-between">
                <Text c="dimmed" fz="sm">
                  {t("Items")}
                </Text>
                <Text fz="sm">{formatMoney(cart?.total ?? 0)}</Text>
              </Group>
              {!!quote.data?.discount && (
                <Group justify="space-between">
                  <Text c="forest.7" fz="sm">
                    {t("Discount")}
                  </Text>
                  <Text c="forest.7" fz="sm">
                    −{formatMoney(quote.data.discount)}
                  </Text>
                </Group>
              )}
              <Group justify="space-between">
                <Text c="dimmed" fz="sm">
                  {t("Delivery")}
                </Text>
                <Text fz="sm">
                  {!quote.data ? "…" : quote.data.deliveryFee > 0 ? formatMoney(quote.data.deliveryFee) : t("Free")}
                </Text>
              </Group>
            </Stack>
            <Group justify="space-between" align="baseline" mt="md">
              <Text fw={700}>{t("Total")}</Text>
              <Text className="price" fz={30} c="var(--brand-text)" data-testid="checkout-total">
                {formatMoney(quote.data?.total ?? cart?.total ?? 0)}
              </Text>
            </Group>
            <Button
              fullWidth
              mt="lg"
              size="lg"
              color="tangerine"
              rightSection={<IconArrowRight size={18} />}
              data-testid="place-order"
              disabled={!selected}
              loading={createOrder.isPending}
              onClick={placeOrder}
            >
              {t("Place order")}
            </Button>
          </Box>
        </Grid.Col>
      </Grid>

      <AddressFormModal
        opened={opened}
        onClose={close}
        onSubmit={handleAddAddress}
        submitting={createAddress.isPending}
      />
    </Container>
  );
}
