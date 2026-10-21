import { Stack, Title, Text } from "@mantine/core";

/** Temporary page body used until a task implements the real screen. */
export function Placeholder({ title, task }: { title: string; task?: string }) {
  return (
    <Stack gap="xs">
      <Title order={2}>{title}</Title>
      <Text c="dimmed">Implemented in {task ?? "a later task"}.</Text>
    </Stack>
  );
}
