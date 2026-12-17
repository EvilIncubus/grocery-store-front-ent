import { t, locale } from "@/i18n";
import { Box, Chip, Group, Stack, Text, ThemeIcon, UnstyledButton } from "@mantine/core";
import { IconTruckDelivery } from "@tabler/icons-react";
import type { DeliverySlot } from "@/types";
import classes from "./DeliverySlots.module.css";

const dayName = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString(locale, { weekday: "short", month: "short", day: "numeric" });

/** Pick a day, then a time window. */
export function DeliverySlots({
  slots,
  value,
  onChange,
}: {
  slots: DeliverySlot[];
  value: DeliverySlot | null;
  onChange: (slot: DeliverySlot) => void;
}) {
  const days = [...new Set(slots.map((s) => s.date))];
  const day = value?.date ?? days[0];
  return (
    <Box className="surface" p="xl" mt="lg" data-testid="delivery-slots">
      <Group gap="sm" mb="md">
        <ThemeIcon size={40} radius="xl" color="forest" variant="light">
          <IconTruckDelivery size={20} />
        </ThemeIcon>
        <Text fw={700} fz="lg">
          {t("Delivery time")}
        </Text>
      </Group>
      <Stack gap="md">
        <div className={classes.days}>
          {days.map((d) => (
            <UnstyledButton
              key={d}
              className={`${classes.day} ${d === day ? classes.dayActive : ""}`}
              aria-pressed={d === day}
              onClick={() => {
                const first = slots.find((s) => s.date === d && s.available > 0);
                if (first) onChange(first);
              }}
            >
              {dayName(d)}
            </UnstyledButton>
          ))}
        </div>
        <Chip.Group
          value={value?.slot ?? null}
          onChange={(v) => {
            const next = slots.find((s) => s.date === day && s.slot === v);
            if (next) onChange(next);
          }}
        >
          <Group gap="xs">
            {slots
              .filter((s) => s.date === day)
              .map((s) => (
                <Chip key={s.slot} value={s.slot} disabled={s.available === 0} size="md" radius="xl">
                  {s.slot.replace("-", "–")}
                  {s.available === 0 ? t(" · full") : s.available <= 2 ? t(" · {0} left", s.available) : ""}
                </Chip>
              ))}
          </Group>
        </Chip.Group>
      </Stack>
    </Box>
  );
}
