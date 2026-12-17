import { t } from "@/i18n";
import { Stack, Title, Text } from "@mantine/core";

/** Temporary page body used until a task implements the real screen. */
export function Placeholder({ title, task }: { title: string; task?: string }) {
  return (
    <Stack gap="xs">
      <Title order={2}>{title}</Title>
      <Text c="dimmed">{t("Implemented in")}{" "}{task ?? t("a later task")}.</Text>
    </Stack>
  );
}
