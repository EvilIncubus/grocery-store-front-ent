import { Button, Container, Group, Text, Title } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import type { Category, CategoryRequest } from "@/types";
import { useCategories } from "@/api/catalog";
import { categoryHooks } from "@/api/catalogAdmin";
import { useAuth } from "@/auth/AuthContext";
import { ResourceTable } from "@/components/admin/ResourceTable";
import { ResourceFormModal, type FormValues } from "@/components/admin/ResourceFormModal";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useCrud } from "./useCrud";

export function CategoriesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const { data, isLoading, isError } = useCategories();
  const create = categoryHooks.useCreate();
  const update = categoryHooks.useUpdate();
  const setStatus = categoryHooks.useSetStatus();
  const hardDelete = categoryHooks.useHardDelete();
  const crud = useCrud<Category>();

  const submit = async (values: FormValues) => {
    const body: CategoryRequest = {
      name: String(values.name ?? ""),
      description: String(values.description ?? ""),
    };
    if (crud.editing) {
      await update.mutateAsync({ id: crud.editing.id, body });
      notifications.show({ color: "green", message: "Category updated" });
    } else {
      await create.mutateAsync(body);
      notifications.show({ color: "green", message: "Category created" });
    }
  };

  const toggleStatus = (row: Category) =>
    setStatus.mutate({ id: row.id, status: row.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" });

  const confirmDelete = () => {
    if (!crud.confirmTarget) return;
    hardDelete.mutate(crud.confirmTarget.id, {
      onSuccess: () => notifications.show({ color: "green", message: "Category deleted" }),
    });
    crud.setConfirmTarget(null);
  };

  return (
    <Container size="lg" py="md">
      <Group justify="space-between" mb="md">
        <Title order={2}>Categories</Title>
        <Button leftSection={<IconPlus size={16} />} onClick={crud.openCreate}>
          New category
        </Button>
      </Group>

      <ResourceTable<Category>
        rows={data ?? []}
        loading={isLoading}
        error={isError}
        showStatus
        columns={[
          { header: "Name", render: (r) => <Text fw={500}>{r.name}</Text> },
          { header: "Description", render: (r) => <Text c="dimmed" size="sm">{r.description}</Text> },
        ]}
        onEdit={crud.openEdit}
        onToggleStatus={toggleStatus}
        onDelete={isAdmin ? crud.setConfirmTarget : undefined}
        deleteLabel="Delete (admin)"
        emptyMessage="No categories yet."
      />

      <ResourceFormModal
        opened={crud.formOpen}
        onClose={crud.closeForm}
        title={crud.editing ? "Edit category" : "New category"}
        submitting={create.isPending || update.isPending}
        onSubmit={submit}
        fields={[
          { name: "name", label: "Name", type: "text", required: true },
          { name: "description", label: "Description", type: "textarea" },
        ]}
        initialValues={{
          name: crud.editing?.name ?? "",
          description: crud.editing?.description ?? "",
        }}
      />

      <ConfirmDialog
        opened={!!crud.confirmTarget}
        onClose={() => crud.setConfirmTarget(null)}
        onConfirm={confirmDelete}
        title="Delete category"
        message={`Permanently delete "${crud.confirmTarget?.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        loading={hardDelete.isPending}
      />
    </Container>
  );
}
