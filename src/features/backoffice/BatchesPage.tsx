import { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Container,
  FileInput,
  Group,
  Modal,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconFileSpreadsheet, IconPlus } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import type { Batch, BatchRequest } from "@/types";
import { useProducts } from "@/api/catalog";
import { useBatches, useCreateBatch, useDeleteBatch, useSetBatchStatus } from "@/api/batches";
import { useAuth } from "@/auth/AuthContext";
import { ResourceTable } from "@/components/admin/ResourceTable";
import { ResourceFormModal, type FormValues } from "@/components/admin/ResourceFormModal";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { formatDate, formatMoney } from "@/lib/format";
import { useCrud } from "./useCrud";

function UploadStubModal({ opened, onClose }: { opened: boolean; onClose: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  return (
    <Modal opened={opened} onClose={onClose} title="Upload batches (.xlsx)" centered>
      <Stack>
        <Alert color="blue" variant="light">
          Bulk Excel import is coming soon (backend BK-20). For now this is a preview of the entry
          point — files aren't parsed yet.
        </Alert>
        <FileInput
          label="Spreadsheet"
          placeholder="Choose .xlsx file"
          accept=".xlsx"
          leftSection={<IconFileSpreadsheet size={16} />}
          value={file}
          onChange={setFile}
        />
        <Group justify="flex-end">
          <Button variant="subtle" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={!file}
            onClick={() => {
              notifications.show({
                color: "blue",
                message: "Upload accepted (stub) — parsing not implemented yet.",
              });
              setFile(null);
              onClose();
            }}
          >
            Upload
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

export function BatchesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const [page, setPage] = useState(0);
  const { data, isLoading, isError } = useBatches(page);
  const { data: productsPage } = useProducts({}, 0, 200);
  const createBatch = useCreateBatch();
  const setStatus = useSetBatchStatus();
  const deleteBatch = useDeleteBatch();
  const crud = useCrud<Batch>();
  const [uploadOpen, uploadHandlers] = useDisclosure(false);

  const productName = useMemo(() => {
    const map = new Map((productsPage?.content ?? []).map((p) => [p.id, p.name]));
    return (id: number) => map.get(id) ?? `#${id}`;
  }, [productsPage]);

  const productOptions = (productsPage?.content ?? []).map((p) => ({
    value: String(p.id),
    label: p.name,
  }));

  const submit = async (values: FormValues) => {
    const body: BatchRequest = {
      productId: Number(values.productId),
      quantity: Number(values.quantity),
      purchasePrice: Number(values.purchasePrice),
      expirationDate: String(values.expirationDate ?? ""),
    };
    await createBatch.mutateAsync(body);
    notifications.show({ color: "green", message: "Batch added — stock updated" });
  };

  const toggleStatus = (row: Batch) =>
    setStatus.mutate({ id: row.id, status: row.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" });

  const confirmDelete = () => {
    if (!crud.confirmTarget) return;
    deleteBatch.mutate(crud.confirmTarget.id, {
      onSuccess: () => notifications.show({ color: "green", message: "Batch deleted" }),
    });
    crud.setConfirmTarget(null);
  };

  return (
    <Container size="xl" py="md">
      <Group justify="space-between" mb="md">
        <Title order={2}>Batches</Title>
        <Group>
          <Button
            variant="light"
            leftSection={<IconFileSpreadsheet size={16} />}
            onClick={uploadHandlers.open}
          >
            Upload .xlsx
          </Button>
          <Button leftSection={<IconPlus size={16} />} onClick={crud.openCreate}>
            New batch
          </Button>
        </Group>
      </Group>

      <ResourceTable<Batch>
        rows={data?.content ?? []}
        loading={isLoading}
        error={isError}
        showStatus
        page={page}
        totalPages={data?.totalPages ?? 1}
        onPageChange={setPage}
        columns={[
          { header: "Product", render: (r) => <Text fw={500}>{productName(r.productId)}</Text> },
          { header: "Quantity", render: (r) => r.quantity, align: "right" },
          { header: "Purchase price", render: (r) => formatMoney(r.purchasePrice), align: "right" },
          { header: "Expiration", render: (r) => formatDate(r.expirationDate) },
        ]}
        onToggleStatus={toggleStatus}
        onDelete={isAdmin ? crud.setConfirmTarget : undefined}
        deleteLabel="Delete (admin)"
        emptyMessage="No batches yet."
      />

      <ResourceFormModal
        opened={crud.formOpen}
        onClose={crud.closeForm}
        title="New batch"
        submitting={createBatch.isPending}
        onSubmit={submit}
        fields={[
          { name: "productId", label: "Product", type: "select", required: true, options: productOptions },
          { name: "quantity", label: "Quantity", type: "number", required: true, min: 1 },
          { name: "purchasePrice", label: "Purchase price", type: "number", required: true, min: 0 },
          { name: "expirationDate", label: "Expiration date", type: "date", required: true },
        ]}
        initialValues={{
          productId: null,
          quantity: null,
          purchasePrice: null,
          expirationDate: null,
        }}
      />

      <ConfirmDialog
        opened={!!crud.confirmTarget}
        onClose={() => crud.setConfirmTarget(null)}
        onConfirm={confirmDelete}
        title="Delete batch"
        message="Permanently delete this batch? This cannot be undone."
        confirmLabel="Delete"
        loading={deleteBatch.isPending}
      />

      <UploadStubModal opened={uploadOpen} onClose={uploadHandlers.close} />
    </Container>
  );
}
