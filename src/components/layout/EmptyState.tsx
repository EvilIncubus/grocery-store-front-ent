import type { ReactNode } from "react";
import { Stack, Text, Title } from "@mantine/core";

/** Friendly empty/blank state with one of the product illustrations. */
export function EmptyState({ art, title, text, action }: { art: string; title: string; text?: string; action?: ReactNode }) {
  return (
    <Stack align="center" gap="xs" py={72} ta="center" className="rise">
      <img src={art} alt="" width={150} style={{ borderRadius: 32, transform: "rotate(-6deg)", boxShadow: "var(--mantine-shadow-md)" }} />
      <Title order={2} mt="lg">
        {title}
      </Title>
      {text && (
        <Text c="dimmed" maw={420}>
          {text}
        </Text>
      )}
      {action && <div style={{ marginTop: 16 }}>{action}</div>}
    </Stack>
  );
}
