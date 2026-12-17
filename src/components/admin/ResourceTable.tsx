import { t } from "@/i18n";
import type { ReactNode } from "react";
import {
  ActionIcon,
  Alert,
  Card,
  Center,
  Group,
  Loader,
  Menu,
  Pagination,
  Table,
  Text,
} from "@mantine/core";
import {
  IconDots,
  IconEdit,
  IconToggleLeft,
  IconToggleRight,
  IconTrash,
} from "@tabler/icons-react";
import type { Status } from "@/types";
import { StatusBadge } from "@/components/StatusBadge";

export interface Column<T> {
  header: string;
  render: (row: T) => ReactNode;
  width?: number | string;
  align?: "left" | "right" | "center";
}

interface Props<T extends { id: number; status?: Status }> {
  columns: Column<T>[];
  rows: T[];
  loading?: boolean;
  error?: boolean;
  /** Show an Active/Inactive column sourced from `row.status`. */
  showStatus?: boolean;
  page?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  onEdit?: (row: T) => void;
  onToggleStatus?: (row: T) => void;
  onDelete?: (row: T) => void;
  deleteLabel?: string;
  emptyMessage?: string;
}

/** Generic back-office table: columns + optional status + row actions + pagination. */
export function ResourceTable<T extends { id: number; status?: Status }>({
  columns,
  rows,
  loading,
  error,
  showStatus,
  page = 0,
  totalPages = 1,
  onPageChange,
  onEdit,
  onToggleStatus,
  onDelete,
  deleteLabel = t("Delete"),
  emptyMessage = t("Nothing here yet."),
}: Props<T>) {
  const hasActions = !!(onEdit || onToggleStatus || onDelete);

  if (loading) {
    return (
      <Center py="xl">
        <Loader />
      </Center>
    );
  }

  if (error) {
    return <Alert color="red">{t("Couldn't load data.")}</Alert>;
  }

  return (
    <Card withBorder padding="lg">
      <Table verticalSpacing="sm" highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            {columns.map((c, i) => (
              <Table.Th key={i} style={{ width: c.width, textAlign: c.align }}>
                {c.header}
              </Table.Th>
            ))}
            {showStatus && <Table.Th>{t("Status")}</Table.Th>}
            {hasActions && <Table.Th style={{ width: 60 }} />}
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={columns.length + (showStatus ? 1 : 0) + (hasActions ? 1 : 0)}>
                <Text c="dimmed" size="sm" ta="center" py="md">
                  {emptyMessage}
                </Text>
              </Table.Td>
            </Table.Tr>
          )}
          {rows.map((row) => (
            <Table.Tr key={row.id} opacity={row.status === "INACTIVE" ? 0.55 : 1}>
              {columns.map((c, i) => (
                <Table.Td key={i} style={{ textAlign: c.align }}>
                  {c.render(row)}
                </Table.Td>
              ))}
              {showStatus && (
                <Table.Td>{row.status && <StatusBadge status={row.status} />}</Table.Td>
              )}
              {hasActions && (
                <Table.Td>
                  <Menu shadow="md" position="bottom-end" withinPortal>
                    <Menu.Target>
                      <ActionIcon variant="subtle" aria-label={t("Row actions")}>
                        <IconDots size={18} />
                      </ActionIcon>
                    </Menu.Target>
                    <Menu.Dropdown>
                      {onEdit && (
                        <Menu.Item leftSection={<IconEdit size={16} />} onClick={() => onEdit(row)}>
                          {t("Edit")}
                        </Menu.Item>
                      )}
                      {onToggleStatus && (
                        <Menu.Item
                          leftSection={
                            row.status === "ACTIVE" ? (
                              <IconToggleLeft size={16} />
                            ) : (
                              <IconToggleRight size={16} />
                            )
                          }
                          onClick={() => onToggleStatus(row)}
                        >
                          {row.status === "ACTIVE" ? t("Deactivate") : t("Activate")}
                        </Menu.Item>
                      )}
                      {onDelete && (
                        <Menu.Item
                          color="red"
                          leftSection={<IconTrash size={16} />}
                          onClick={() => onDelete(row)}
                        >
                          {deleteLabel}
                        </Menu.Item>
                      )}
                    </Menu.Dropdown>
                  </Menu>
                </Table.Td>
              )}
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>

      {totalPages > 1 && onPageChange && (
        <Group justify="center" mt="md">
          <Pagination total={totalPages} value={page + 1} onChange={(v) => onPageChange(v - 1)} />
        </Group>
      )}
    </Card>
  );
}
