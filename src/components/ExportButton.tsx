import { t } from "@/i18n";
import { Button } from "@mantine/core";
import { IconDownload } from "@tabler/icons-react";

export function ExportButton({ onClick, label = t("Export CSV"), disabled, loading }: { onClick: () => void; label?: string; disabled?: boolean; loading?: boolean }) {
  return (
    <Button variant="default" leftSection={<IconDownload size={16} />} onClick={onClick} disabled={disabled} loading={loading} data-testid="export-csv">
      {label}
    </Button>
  );
}
