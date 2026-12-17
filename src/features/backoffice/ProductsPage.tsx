import { t, tr } from "@/i18n";
import { useState } from "react";
import { Button, Container, Group, Text, Title } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import type { Product, ProductRequest } from "@/types";
import { useProducts, useProductTypes, useVendors } from "@/api/catalog";
import { productHooks } from "@/api/catalogAdmin";
import { useAuth } from "@/auth/AuthContext";
import { ResourceTable } from "@/components/admin/ResourceTable";
import { ResourceFormModal, type FormValues } from "@/components/admin/ResourceFormModal";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { formatMoney } from "@/lib/format";
import { useCrud } from "./useCrud";
import { Thumb } from "@/components/layout/Thumb";

export function ProductsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const [page, setPage] = useState(0);
  const { data, isLoading, isError } = useProducts({}, page);
  const { data: productTypes } = useProductTypes();
  const { data: vendors } = useVendors();
  const create = productHooks.useCreate();
  const update = productHooks.useUpdate();
  const setStatus = productHooks.useSetStatus();
  const hardDelete = productHooks.useHardDelete();
  const crud = useCrud<Product>();

  const typeOptions = (productTypes ?? []).map((t) => ({ value: String(t.id), label: tr(t.name) }));
  const vendorOptions = (vendors ?? []).map((v) => ({ value: String(v.id), label: tr(v.name) }));

  const submit = async (values: FormValues) => {
    const body: ProductRequest = {
      name: String(values.name ?? ""),
      description: String(values.description ?? ""),
      price: Number(values.price),
      productTypeId: Number(values.productTypeId),
      vendorId: Number(values.vendorId),
    };
    if (crud.editing) {
      await update.mutateAsync({ id: crud.editing.id, body });
      notifications.show({ color: "green", message: t("Product updated") });
    } else {
      await create.mutateAsync(body);
      notifications.show({ color: "green", message: t("Product created") });
    }
  };

  const toggleStatus = (row: Product) =>
    setStatus.mutate({ id: row.id, status: row.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" });

  const confirmDelete = () => {
    if (!crud.confirmTarget) return;
    hardDelete.mutate(crud.confirmTarget.id, {
      onSuccess: () => notifications.show({ color: "green", message: t("Product deleted") }),
    });
    crud.setConfirmTarget(null);
  };

  return (
    <Container size="xl" py="md">
      <Group justify="space-between" mb="md">
        <Title order={2}>{t("Products")}</Title>
        <Button leftSection={<IconPlus size={16} />} onClick={crud.openCreate}>
          {t("New product")}
        </Button>
      </Group>

      <ResourceTable<Product>
        rows={data?.content ?? []}
        loading={isLoading}
        error={isError}
        showStatus
        page={page}
        totalPages={data?.totalPages ?? 1}
        onPageChange={setPage}
        columns={[
          { header: "", width: 64, render: (r) => <Thumb src={r.imageUrl} alt="" size={44} /> },
          { header: t("Name"), render: (r) => <Text fw={600}>{tr(r.name)}</Text> },
          { header: t("Price"), render: (r) => formatMoney(r.price), align: "right" },
          { header: t("Type"), render: (r) => tr(r.productType.name) },
          { header: t("Vendor"), render: (r) => r.vendor.name },
          { header: t("Stock"), render: (r) => r.availableQuantity, align: "right" },
        ]}
        onEdit={crud.openEdit}
        onToggleStatus={toggleStatus}
        onDelete={isAdmin ? crud.setConfirmTarget : undefined}
        deleteLabel={t("Delete (admin)")}
        emptyMessage={t("No products yet.")}
      />

      <ResourceFormModal
        opened={crud.formOpen}
        onClose={crud.closeForm}
        title={crud.editing ? t("Edit product") : t("New product")}
        submitting={create.isPending || update.isPending}
        onSubmit={submit}
        fields={[
          { name: "name", label: t("Name"), type: "text", required: true },
          { name: "price", label: t("Sale price"), type: "number", required: true, min: 0 },
          { name: "productTypeId", label: t("Product type"), type: "select", required: true, options: typeOptions },
          { name: "vendorId", label: t("Vendor"), type: "select", required: true, options: vendorOptions },
          { name: "description", label: t("Description"), type: "textarea" },
        ]}
        initialValues={{
          name: crud.editing?.name ?? "",
          price: crud.editing?.price ?? null,
          productTypeId: crud.editing ? String(crud.editing.productType.id) : null,
          vendorId: crud.editing ? String(crud.editing.vendor.id) : null,
          description: crud.editing?.description ?? "",
        }}
      />

      <ConfirmDialog
        opened={!!crud.confirmTarget}
        onClose={() => crud.setConfirmTarget(null)}
        onConfirm={confirmDelete}
        title={t("Delete product")}
        message={t("Permanently delete \"{0}\"? This cannot be undone.", crud.confirmTarget?.name)}
        confirmLabel={t("Delete")}
        loading={hardDelete.isPending}
      />
    </Container>
  );
}
