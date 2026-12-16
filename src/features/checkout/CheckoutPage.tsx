import { useEffect, useState } from "react";
import {
  Alert,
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
  ThemeIcon,
} from "@mantine/core";
import { IconArrowRight, IconMapPin, IconPlus } from "@tabler/icons-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/layout/EmptyState";
import { Thumb } from "@/components/layout/Thumb";
import basketArt from "@/assets/art/strawberries.svg";
import { useDisclosure } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import { Link, useNavigate } from "react-router-dom";
import type { AddressRequest } from "@/types";
import { useCart } from "@/api/cart";
import { useAddresses, useCreateAddress } from "@/api/addresses";
import { useCreateOrder } from "@/api/orders";
import { AddressFormModal } from "@/features/profile/AddressFormModal";
import { formatMoney } from "@/lib/format";

export function CheckoutPage() {
  const { data: cart, isLoading: cartLoading } = useCart();
  const { data: addresses, isLoading: addrLoading } = useAddresses();
  const createAddress = useCreateAddress();
  const createOrder = useCreateOrder();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [opened, { open, close }] = useDisclosure(false);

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
          title="Nothing to check out yet"
          text="Your basket is empty. Add something tasty first."
          action={
            <Button component={Link} to="/" size="lg" color="tangerine">
              Back to the shop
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
      setError("Please choose a delivery address.");
      return;
    }
    setError(null);
    createOrder.mutate(
      { addressId: Number(selected) },
      {
        onSuccess: (order) => navigate(`/pay/${order.id}`),
        onError: (e) => {
          const res = (e as { response?: { status?: number; data?: { message?: string } } })
            ?.response;
          setError(
            res?.status === 409
              ? res.data?.message ?? "An item in your cart is no longer available."
              : "Couldn't place the order. Please try again.",
          );
        },
      },
    );
  };

  return (
    <Container size="xl" py={48}>
      <PageHeader eyebrow="Checkout" title={<>Where should it <em>go?</em></>} subtitle="Step 1 of 2: delivery address and review" />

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
                  Delivery address
                </Text>
              </Group>
              <Button variant="light" leftSection={<IconPlus size={16} />} onClick={open} data-testid="add-address">
                Add new
              </Button>
            </Group>

            {addresses && addresses.length === 0 ? (
              <Text c="dimmed" size="sm">
                No addresses yet. Add one to continue.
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
                            {a.apartment ? `, apt ${a.apartment}` : ""}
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
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 5 }}>
          <Box className="surface" p="xl">
            <Text fw={700} fz="lg" mb="md">
              Your order
            </Text>
            <Stack gap="sm">
              {items.map((item) => (
                <Group key={item.id} wrap="nowrap" gap="sm">
                  <Thumb src={item.imageUrl} alt="" size={48} />
                  <Box style={{ flex: 1, minWidth: 0 }}>
                    <Text fw={600} fz="sm" truncate>
                      {item.productName}
                    </Text>
                    <Text fz="xs" c="dimmed">
                      {item.quantity} × {formatMoney(item.unitPrice)}
                    </Text>
                  </Box>
                  <Text fw={650} fz="sm">
                    {formatMoney(item.lineTotal)}
                  </Text>
                </Group>
              ))}
            </Stack>
            <Divider my="lg" />
            <Group justify="space-between" align="baseline">
              <Text fw={700}>Total</Text>
              <Text className="price" fz={30} c="forest.9">
                {formatMoney(cart?.total ?? 0)}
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
              Place order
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
