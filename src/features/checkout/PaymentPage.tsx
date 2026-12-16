import { paymentSimulation } from "./paymentSimulation";
import { useState } from "react";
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
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import { IconCheck, IconCreditCard, IconX } from "@tabler/icons-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { PaymentMethod } from "@/types";
import { useOrder } from "@/api/orders";
import { usePay } from "@/api/payments";
import { formatMoney } from "@/lib/format";
import { PaymentOutcomeToggle } from "./PaymentOutcomeToggle";

export function PaymentPage() {
  const { orderId } = useParams();
  const id = Number(orderId);
  const { data: order, isLoading, isError } = useOrder(id);
  const pay = usePay();
  const navigate = useNavigate();
  const [method, setMethod] = useState<PaymentMethod>("CARD");
  const [failed, setFailed] = useState(false);

  if (isLoading) {
    return (
      <Center py="xl">
        <Loader />
      </Center>
    );
  }

  if (isError || !order) {
    return (
      <Container size="sm" py="md">
        <Alert color="red">Order not found.</Alert>
      </Container>
    );
  }

  const alreadyPaid = order.status !== "PENDING_PAYMENT";

  const handlePay = () => {
    setFailed(false);
    pay.mutate(
      {
        orderId: id,
        method,
        ...(paymentSimulation.enabled ? { simulateOutcome: paymentSimulation.get() } : {}),
      },
      {
        onSuccess: (payment) => {
          if (payment.status === "SUCCESS") {
            navigate(`/orders/${id}`);
          } else {
            setFailed(true);
          }
        },
        onError: () => setFailed(true),
      },
    );
  };

  return (
    <Container size="sm" py="md">
      <Title order={2} mb="md">
        Payment
      </Title>

      <Card withBorder radius="md" padding="lg">
        <Group justify="space-between">
          <Text>Order #{order.id}</Text>
          <Text c="dimmed">{order.status}</Text>
        </Group>
        <Divider my="sm" />
        <Group justify="space-between">
          <Text fw={700}>Amount due</Text>
          <Text fw={700} size="lg">
            {formatMoney(order.totalPrice)}
          </Text>
        </Group>

        {alreadyPaid ? (
          <Stack align="center" gap="sm" mt="lg">
            <ThemeIcon color="green" size="xl" radius="xl">
              <IconCheck />
            </ThemeIcon>
            <Text>This order is already {order.status.toLowerCase()}.</Text>
            <Button component={Link} to={`/orders/${order.id}`}>
              View order
            </Button>
          </Stack>
        ) : (
          <>
            {failed && (
              <Alert color="red" mt="md" icon={<IconX size={18} />} data-testid="payment-failed">
                Payment failed. Please try again.
              </Alert>
            )}

            <Radio.Group
              label="Payment method"
              mt="md"
              value={method}
              onChange={(v) => setMethod(v as PaymentMethod)}
            >
              <Group mt="xs">
                <Radio value="CARD" label="Card" />
                <Radio value="CASH" label="Cash on delivery" />
              </Group>
            </Radio.Group>

            <Button
              fullWidth
              mt="lg"
              size="md"
              leftSection={<IconCreditCard size={18} />}
              data-testid="pay-button"
              loading={pay.isPending}
              onClick={handlePay}
            >
              Pay {formatMoney(order.totalPrice)}
            </Button>

            <Divider my="md" />
            <PaymentOutcomeToggle />
          </>
        )}
      </Card>
    </Container>
  );
}
