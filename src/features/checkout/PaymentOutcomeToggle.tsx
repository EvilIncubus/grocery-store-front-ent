import { useEffect, useState } from "react";
import { Paper, SegmentedControl, Stack, Text } from "@mantine/core";

const useMocks = import.meta.env.VITE_USE_MOCKS === "true";

/**
 * Dev-only control to force the emulated payment outcome (SUCCESS/FAILED) so both
 * paths are demoable. Lazy-loads the mock config so it never bundles into a real-API build.
 */
export function PaymentOutcomeToggle() {
  const [outcome, setOutcome] = useState<"SUCCESS" | "FAILED">("SUCCESS");
  const [setter, setSetter] = useState<((v: "SUCCESS" | "FAILED") => void) | null>(null);

  useEffect(() => {
    if (!useMocks) return;
    let active = true;
    import("@/mocks/config").then(({ mockConfig }) => {
      if (!active) return;
      setOutcome(mockConfig.paymentOutcome);
      setSetter(() => (v: "SUCCESS" | "FAILED") => {
        mockConfig.paymentOutcome = v;
      });
    });
    return () => {
      active = false;
    };
  }, []);

  if (!useMocks) return null;

  return (
    <Paper withBorder p="sm" radius="md" bg="var(--mantine-color-gray-0)">
      <Stack gap={4}>
        <Text size="xs" c="dimmed" fw={600}>
          Dev: payment outcome
        </Text>
        <SegmentedControl
          size="xs"
          value={outcome}
          data={[
            { value: "SUCCESS", label: "Success" },
            { value: "FAILED", label: "Fail" },
          ]}
          onChange={(v) => {
            const next = v as "SUCCESS" | "FAILED";
            setOutcome(next);
            setter?.(next);
          }}
        />
      </Stack>
    </Paper>
  );
}
