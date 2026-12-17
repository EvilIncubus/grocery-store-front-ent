import { t } from "@/i18n";
import { Group, Rating, Text } from "@mantine/core";

/** Read-only star rating with the number of reviews; renders nothing until someone has rated. */
export function Stars({ rating, count, size = "xs" }: { rating?: number | null; count?: number; size?: "xs" | "sm" | "md" }) {
  if (!rating) return null;
  return (
    <Group gap={5} wrap="nowrap" aria-label={t("Rated {0} out of 5 by {1} customers", rating, count)}>
      <Rating value={rating} fractions={2} readOnly size={size} color="tangerine" />
      <Text fz={size === "xs" ? 11.5 : "sm"} c="dimmed">
        {rating.toFixed(1)} ({count})
      </Text>
    </Group>
  );
}
