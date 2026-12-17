import { t, tr } from "@/i18n";
import { useMemo } from "react";
import { Button, Container, Group, Text, Title } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import type { ProductType, ProductTypeRequest } from "@/types";
import { useCategories, useProductTypes } from "@/api/catalog";
import { productTypeHooks } from "@/api/catalogAdmin";
import { useAuth } from "@/auth/AuthContext";
import { ResourceTable } from "@/components/admin/ResourceTable";
import { ResourceFormModal, type FormValues } from "@/components/admin/ResourceFormModal";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useCrud } from "./useCrud";

export function ProductTypesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const { data, isLoading, isError } = useProductTypes();
  const { data: categories } = useCategories();
  const create = productTypeHooks.useCreate();
  const update = productTypeHooks.useUpdate();
  const setStatus = productTypeHooks.useSetStatus();
  const hardDelete = productTypeHooks.useHardDelete();
  const crud = useCrud<ProductType>();

  const categoryName = useMemo(() => {
    const map = new Map((categories ?? []).map((c) => [c.id, c.name]));
    return (id: number) => map.get(id) ?? `#${id}`;
  }, [categories]);

  const categoryOptions = (categories ?? []).map((c) => ({ value: String(c.id), label: tr(c.name) }));

  const submit = async (values: FormValues) => {
    const body: ProductTypeRequest = {
      name: String(values.name ?? ""),
      description: String(values.description ?? ""),
      categoryId: Number(values.categoryId),
    };
    if (crud.editing) {
      await update.mutateAsync({ id: crud.editing.id, body });
      notifications.show({ color: "green", message: t("Product type updated") });
    } else {
      await create.mutateAsync(body);
      notifications.show({ color: "green", message: t("Product type created") });
    }
  };

  const toggleStatus = (row: ProductType) =>
    setStatus.mutate({ id: row.id, status: row.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" });

  const confirmDelete = () => {
    if (!crud.confirmTarget) return;
    hardDelete.mutate(crud.confirmTarget.id, {
      onSuccess: () => notifications.show({ color: "green", message: t("Product type deleted") }),
    });
    crud.setConfirmTarget(null);
  };

  return (
    <Container size="lg" py="md">
      <Group justify="space-between" mb="md">
        <Title order={2}>{t("Product types")}</Title>
        <Button leftSection={<IconPlus size={16} />} onClick={crud.openCreate}>
          {t("New product type")}
        </Button>
      </Group>

      <ResourceTable<ProductType>
        rows={data ?? []}
        loading={isLoading}
        error={isError}
        showStatus
        columns={[
          { header: t("Name"), render: (r) => <Text fw={500}>{tr(r.name)}</Text> },
          { header: t("Category"), render: (r) => categoryName(r.categoryId) },
          { header: t("Description"), render: (r) => <Text c="dimmed" size="sm">{tr(r.description)}</Text> },
        ]}
        onEdit={crud.openEdit}
        onToggleStatus={toggleStatus}
        onDelete={isAdmin ? crud.setConfirmTarget : undefined}
        deleteLabel={t("Delete (admin)")}
        emptyMessage={t("No product types yet.")}
      />

      <ResourceFormModal
        opened={crud.formOpen}
        onClose={crud.closeForm}
        title={crud.editing ? t("Edit product type") : t("New product type")}
        submitting={create.isPending || update.isPending}
        onSubmit={submit}
        fields={[
          { name: "name", label: t("Name"), type: "text", required: true },
          { name: "categoryId", label: t("Category"), type: "select", required: true, options: categoryOptions },
          { name: "description", label: t("Description"), type: "textarea" },
        ]}
        initialValues={{
          name: crud.editing?.name ?? "",
          categoryId: crud.editing ? String(crud.editing.categoryId) : null,
          description: crud.editing?.description ?? "",
        }}
      />

      <ConfirmDialog
        opened={!!crud.confirmTarget}
        onClose={() => crud.setConfirmTarget(null)}
        onConfirm={confirmDelete}
        title={t("Delete product type")}
        message={t("Permanently delete \"{0}\"? This cannot be undone.", crud.confirmTarget?.name)}
        confirmLabel={t("Delete")}
        loading={hardDelete.isPending}
      />
    </Container>
  );
}
