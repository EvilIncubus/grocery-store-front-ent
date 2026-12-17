import { t } from "@/i18n";
import { useEffect, useState } from "react";
import { Paper, SegmentedControl, Stack, Text } from "@mantine/core";
import { paymentSimulation, type SimulatedOutcome } from "./paymentSimulation";

const useMocks = import.meta.env.VITE_USE_MOCKS === "true";

/**
 * Dev/test control to force the emulated payment outcome (SUCCESS/FAILED) so both paths are
 * demoable. With mocks it drives the MSW config; with the real backend it sets `simulateOutcome`
 * on the payment request (the backend payment gateway is a mock too).
 */
export function PaymentOutcomeToggle() {
  const [outcome, setOutcome] = useState<SimulatedOutcome>(paymentSimulation.get());
  const [mockSetter, setMockSetter] = useState<((v: SimulatedOutcome) => void) | null>(null);

  useEffect(() => {
    if (!useMocks) return;
    let active = true;
    import("@/mocks/config").then(({ mockConfig }) => {
      if (!active) return;
      setOutcome(mockConfig.paymentOutcome);
      setMockSetter(() => (v: SimulatedOutcome) => {
        mockConfig.paymentOutcome = v;
      });
    });
    return () => {
      active = false;
    };
  }, []);

  if (!useMocks && !paymentSimulation.enabled) return null;

  return (
    <Paper withBorder p="sm" radius="lg" bg="var(--mantine-color-body)" data-testid="payment-outcome-toggle">
      <Stack gap={4}>
        <Text size="xs" c="dimmed" fw={600}>
          {t("Dev: payment outcome")}
        </Text>
        <SegmentedControl
          size="xs"
          value={outcome}
          data={[
            { value: "SUCCESS", label: t("Success") },
            { value: "FAILED", label: t("Fail") },
          ]}
          onChange={(v) => {
            const next = v as SimulatedOutcome;
            setOutcome(next);
            paymentSimulation.set(next);
            mockSetter?.(next);
          }}
        />
      </Stack>
    </Paper>
  );
}
