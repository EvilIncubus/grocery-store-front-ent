import { t, plural } from "@/i18n";
import { statusLabel } from "@/components/OrderStatusBadge";
import { paymentSimulation } from "./paymentSimulation";
import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Container,
  Divider,
  Group,
  Radio,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  ThemeIcon,
} from "@mantine/core";
import { IconCash, IconCheck, IconCreditCard, IconLock, IconX } from "@tabler/icons-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { LogoMark } from "@/components/brand/Logo";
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
      <Container size="sm" py={48}>
        <Skeleton h={48} w={260} mb={32} />
        <Skeleton h={360} radius={28} />
      </Container>
    );
  }

  if (isError || !order) {
    return (
      <Container size="sm" py={48}>
        <Alert color="red" radius="lg">
          {t("Order not found.")}
        </Alert>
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
    <Container size="sm" py={48}>
      <PageHeader eyebrow={t("Order #{0}", order.id)} title={<>{t("Time to")}{" "}<em>{t("pay")}</em></>} subtitle={t("Step 2 of 2: choose how you would like to pay")} />

      <Box className="surface" p="xl">
        <Box
          p="lg"
          mb="xl"
          style={{
            borderRadius: 24,
            color: "#fff",
            background:
              "radial-gradient(circle at 85% 0%, rgba(249,123,23,0.55), transparent 45%), var(--mantine-color-forest-9)",
          }}
        >
          <Group justify="space-between" align="flex-start">
            <div>
              <Text fz="xs" fw={700} tt="uppercase" c="#a9c2b3" style={{ letterSpacing: "0.1em" }}>
                {t("Amount due")}
              </Text>
              <Text className="price" fz={44} lh={1.1}>
                {formatMoney(order.totalPrice)}
              </Text>
            </div>
            <LogoMark inverted size={40} />
          </Group>
          <Text fz="sm" c="#cfe0d5" mt="md">
            {order.items.length} {plural(order.items.length, "product", "products")}{" "}{t("· Groceries Story")}
          </Text>
        </Box>

        {alreadyPaid ? (
          <Stack align="center" gap="sm" py="md">
            <ThemeIcon color="forest" size={56} radius="xl">
              <IconCheck size={28} />
            </ThemeIcon>
            <Text fw={600}>{t("This order is already {0}.", statusLabel(order.status).toLowerCase())}</Text>
            <Button component={Link} to={`/orders/${order.id}`}>
              {t("View order")}
            </Button>
          </Stack>
        ) : (
          <>
            {failed && (
              <Alert color="red" radius="lg" mb="lg" icon={<IconX size={18} />} data-testid="payment-failed" title={t("Payment failed")}>
                {t("Your card was not charged. Please try again.")}
              </Alert>
            )}

            <Radio.Group label={t("Payment method")} value={method} onChange={(v) => setMethod(v as PaymentMethod)}>
              <SimpleGrid cols={2} mt="xs">
                {(
                  [
                    { value: "CARD", label: t("Card"), hint: t("Visa, Mastercard"), icon: <IconCreditCard size={22} /> },
                    { value: "CASH", label: t("Cash"), hint: t("Pay on delivery"), icon: <IconCash size={22} /> },
                  ] as const
                ).map((m) => (
                  <Radio.Card key={m.value} value={m.value} radius="lg" p="md" style={{ borderWidth: 1.5 }}>
                    <Group wrap="nowrap" gap="sm">
                      <Radio.Indicator />
                      <div style={{ flex: 1 }}>
                        <Text fw={650}>{m.label}</Text>
                        <Text fz="xs" c="dimmed">
                          {m.hint}
                        </Text>
                      </div>
                      {m.icon}
                    </Group>
                  </Radio.Card>
                ))}
              </SimpleGrid>
            </Radio.Group>

            <Button
              fullWidth
              mt="xl"
              size="lg"
              color="tangerine"
              leftSection={<IconLock size={18} />}
              data-testid="pay-button"
              loading={pay.isPending}
              onClick={handlePay}
            >
              {t("Pay {0}", formatMoney(order.totalPrice))}
            </Button>

            <Divider my="lg" />
            <PaymentOutcomeToggle />
          </>
        )}
      </Box>
    </Container>
  );
}
