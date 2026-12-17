import { t } from "@/i18n";
import { Badge } from "@mantine/core";
import type { Status } from "@/types";

/** Active/inactive badge shared across all back-office tables. */
export function StatusBadge({ status }: { status: Status }) {
  return (
    <Badge color={status === "ACTIVE" ? "green" : "gray"} variant="light">
      {status === "ACTIVE" ? t("Active") : t("Inactive")}
    </Badge>
  );
}
