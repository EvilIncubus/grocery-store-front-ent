import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Center,
  Container,
  Divider,
  Group,
  Loader,
  Radio,
  Stack,
  Table,
  Text,
  Title,
} from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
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
      <Center py="xl">
        <Loader />
      </Center>
    );
  }

  const items = cart?.items ?? [];

  if (items.length === 0) {
    return (
      <Container size="md" py="xl">
        <Center>
          <Stack align="center" gap="sm">
            <Title order={3}>Your cart is empty</Title>
            <Button component={Link} to="/">
              Back to storefront
            </Button>
          </Stack>
        </Center>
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
    <Container size="lg" py="md">
      <Title order={2} mb="md">
        Checkout
      </Title>

      {error && (
        <Alert color="red" mb="md">
          {error}
        </Alert>
      )}

      <Group align="flex-start" grow>
        <Card withBorder radius="md" padding="lg">
          <Group justify="space-between" mb="sm">
            <Title order={4}>Delivery address</Title>
            <Button size="xs" variant="light" leftSection={<IconPlus size={16} />} onClick={open} data-testid="add-address">
              Add new
            </Button>
          </Group>

          {addresses && addresses.length === 0 ? (
            <Text c="dimmed" size="sm">
              No addresses yet — add one to continue.
            </Text>
          ) : (
            <Radio.Group value={selected} onChange={setSelected}>
              <Stack gap="xs">
                {addresses?.map((a) => (
                  <Radio
                    key={a.id}
                    value={String(a.id)}
                    label={`${a.street} ${a.houseNumber}${a.apartment ? `, apt ${a.apartment}` : ""}, ${a.city} ${a.postalCode}`}
                  />
                ))}
              </Stack>
            </Radio.Group>
          )}
        </Card>

        <Card withBorder radius="md" padding="lg">
          <Title order={4} mb="sm">
            Order summary
          </Title>
          <Table>
            <Table.Tbody>
              {items.map((item) => (
                <Table.Tr key={item.id}>
                  <Table.Td>
                    {item.productName} × {item.quantity}
                  </Table.Td>
                  <Table.Td ta="right">{formatMoney(item.lineTotal)}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
          <Divider my="sm" />
          <Group justify="space-between">
            <Text fw={700}>Total</Text>
            <Text fw={700}>{formatMoney(cart?.total ?? 0)}</Text>
          </Group>
          <Button
            fullWidth
            mt="md"
            size="md"
            data-testid="place-order"
            disabled={!selected}
            loading={createOrder.isPending}
            onClick={placeOrder}
          >
            Place order
          </Button>
        </Card>
      </Group>

      <AddressFormModal
        opened={opened}
        onClose={close}
        onSubmit={handleAddAddress}
        submitting={createAddress.isPending}
      />
    </Container>
  );
}
