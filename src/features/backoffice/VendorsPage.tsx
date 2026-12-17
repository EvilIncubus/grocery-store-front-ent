import { t, tr } from "@/i18n";
import { Button, Container, Group, Text, Title } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import type { Vendor, VendorRequest } from "@/types";
import { useVendors } from "@/api/catalog";
import { vendorHooks } from "@/api/catalogAdmin";
import { useAuth } from "@/auth/AuthContext";
import { ResourceTable } from "@/components/admin/ResourceTable";
import { ResourceFormModal, type FormValues } from "@/components/admin/ResourceFormModal";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useCrud } from "./useCrud";

export function VendorsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const { data, isLoading, isError } = useVendors();
  const create = vendorHooks.useCreate();
  const update = vendorHooks.useUpdate();
  const setStatus = vendorHooks.useSetStatus();
  const hardDelete = vendorHooks.useHardDelete();
  const crud = useCrud<Vendor>();

  const submit = async (values: FormValues) => {
    const body: VendorRequest = { name: String(values.name ?? "") };
    if (crud.editing) {
      await update.mutateAsync({ id: crud.editing.id, body });
      notifications.show({ color: "green", message: t("Vendor updated") });
    } else {
      await create.mutateAsync(body);
      notifications.show({ color: "green", message: t("Vendor created") });
    }
  };

  const toggleStatus = (row: Vendor) =>
    setStatus.mutate({ id: row.id, status: row.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" });

  const confirmDelete = () => {
    if (!crud.confirmTarget) return;
    hardDelete.mutate(crud.confirmTarget.id, {
      onSuccess: () => notifications.show({ color: "green", message: t("Vendor deleted") }),
    });
    crud.setConfirmTarget(null);
  };

  return (
    <Container size="lg" py="md">
      <Group justify="space-between" mb="md">
        <Title order={2}>{t("Vendors")}</Title>
        <Button leftSection={<IconPlus size={16} />} onClick={crud.openCreate}>
          {t("New vendor")}
        </Button>
      </Group>

      <ResourceTable<Vendor>
        rows={data ?? []}
        loading={isLoading}
        error={isError}
        showStatus
        columns={[{ header: t("Name"), render: (r) => <Text fw={500}>{tr(r.name)}</Text> }]}
        onEdit={crud.openEdit}
        onToggleStatus={toggleStatus}
        onDelete={isAdmin ? crud.setConfirmTarget : undefined}
        deleteLabel={t("Delete (admin)")}
        emptyMessage={t("No vendors yet.")}
      />

      <ResourceFormModal
        opened={crud.formOpen}
        onClose={crud.closeForm}
        title={crud.editing ? t("Edit vendor") : t("New vendor")}
        submitting={create.isPending || update.isPending}
        onSubmit={submit}
        fields={[{ name: "name", label: t("Name"), type: "text", required: true }]}
        initialValues={{ name: crud.editing?.name ?? "" }}
      />

      <ConfirmDialog
        opened={!!crud.confirmTarget}
        onClose={() => crud.setConfirmTarget(null)}
        onConfirm={confirmDelete}
        title={t("Delete vendor")}
        message={t("Permanently delete \"{0}\"? This cannot be undone.", crud.confirmTarget?.name)}
        confirmLabel={t("Delete")}
        loading={hardDelete.isPending}
      />
    </Container>
  );
}
