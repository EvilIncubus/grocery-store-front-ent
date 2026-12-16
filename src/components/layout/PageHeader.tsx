import type { ReactNode } from "react";
import { Group, Text, Title } from "@mantine/core";

/** Consistent page heading: small eyebrow, serif title, optional subtitle and right-hand actions. */
export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <Group justify="space-between" align="flex-end" mb={32} className="rise">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <Title order={1} fz={{ base: 34, md: 48 }} mt={eyebrow ? 6 : 0}>
          {title}
        </Title>
        {subtitle && (
          <Text c="dimmed" mt={6}>
            {subtitle}
          </Text>
        )}
      </div>
      {actions}
    </Group>
  );
}
