import { t, tr } from "@/i18n";
import { useMemo, useState } from "react";
import {
  Alert,
  Badge,
  Box,
  Button,
  Center,
  Container,
  FileInput,
  Group,
  Loader,
  Menu,
  ActionIcon,
  Modal,
  NumberInput,
  Pagination,
  SegmentedControl,
  Stack,
  Table,
  Text,
  TextInput,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconCalendarDue,
  IconDots,
  IconFileSpreadsheet,
  IconPackageImport,
  IconPlus,
  IconToggleLeft,
  IconToggleRight,
  IconTrash,
  IconTrashX,
  IconTruckDelivery,
} from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import { Link } from "react-router-dom";
import type { Batch, BatchRequest, BatchStage } from "@/types";
import { useProducts } from "@/api/catalog";
import {
  useBatches,
  useCreateBatch,
  useDeleteBatch,
  useReceiveBatch,
  useSetBatchStatus,
  useWriteOffBatch,
} from "@/api/batches";
import { useAuth } from "@/auth/AuthContext";
import { ResourceFormModal, type FormValues } from "@/components/admin/ResourceFormModal";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { PageHeader } from "@/components/layout/PageHeader";
import { Thumb } from "@/components/layout/Thumb";
import { StatusBadge } from "@/components/StatusBadge";
import { daysUntil, formatDate, formatMoney, localToday } from "@/lib/format";
import { useCrud } from "./useCrud";

export const STAGES: Record<BatchStage, { label: string; color: string; hint: string }> = {
  ORDERED: { label: t("Ordered"), color: "blue", hint: t("On its way from the supplier, not on sale yet") },
  IN_STOCK: { label: t("In stock"), color: "forest", hint: t("In the store and on sale") },
  WRITTEN_OFF: { label: t("Written off"), color: "gray", hint: t("Thrown away: expired or damaged") },
};

export function StageBadge({ stage }: { stage: BatchStage }) {
  const s = STAGES[stage];
  return (
    <Badge variant="light" color={s.color} title={s.hint} style={{ maxWidth: "none", overflow: "visible" }}>
      {s.label}
    </Badge>
  );
}

const today = localToday;

/** Use-by date with a hint of how close it is. */
function ExpiryCell({ batch }: { batch: Batch }) {
  if (batch.stage === "ORDERED") {
    return (
      <Stack gap={0}>
        <Text fz="sm">{batch.expectedDate ? formatDate(batch.expectedDate) : t("Soon")}</Text>
        <Text fz="xs" c="dimmed">
          {t("expected delivery")}
        </Text>
      </Stack>
    );
  }
  const left = daysUntil(batch.expirationDate);
  const live = batch.stage === "IN_STOCK" && batch.quantity > 0;
  return (
    <Stack gap={0}>
      <Text fz="sm">{formatDate(batch.expirationDate)}</Text>
      {live && (
        <Text fz="xs" c={left < 0 ? "red.7" : left <= 3 ? "tangerine.8" : "dimmed"} fw={left <= 3 ? 650 : 400}>
          {left < 0 ? t("expired {0}d ago", -left) : left === 0 ? t("use by today") : t("{0}d left", left)}
        </Text>
      )}
    </Stack>
  );
}

function QuantityCell({ batch }: { batch: Batch }) {
  if (batch.stage === "WRITTEN_OFF") {
    return (
      <Stack gap={0} align="flex-end">
        <Text fz="sm" c="red.7" fw={650}>
          {batch.wasteQuantity ?? 0}{" "}{t("wasted")}
        </Text>
        {batch.initialQuantity != null && (
          <Text fz="xs" c="dimmed">
            {t("of {0}", batch.initialQuantity)}
          </Text>
        )}
      </Stack>
    );
  }
  return (
    <Stack gap={0} align="flex-end">
      <Text fz="sm" fw={650}>
        {batch.quantity}
      </Text>
      {batch.stage === "IN_STOCK" && batch.initialQuantity != null && batch.initialQuantity !== batch.quantity && (
        <Text fz="xs" c="dimmed">
          {t("of {0}", batch.initialQuantity)}
        </Text>
      )}
    </Stack>
  );
}

function ReceiveModal({ batch, onClose }: { batch: Batch | null; onClose: () => void }) {
  const receive = useReceiveBatch();
  const [qty, setQty] = useState<number | string>("");
  const [date, setDate] = useState("");
  const close = () => {
    setQty("");
    setDate("");
    onClose();
  };
  if (!batch) return null;
  const submit = () =>
    receive.mutate(
      {
        id: batch.id,
        body: {
          quantity: qty === "" ? undefined : Number(qty),
          expirationDate: date || undefined,
        },
      },
      {
        onSuccess: (b) => {
          notifications.show({
            color: "green",
            title: t("Delivery checked in"),
            message: t("{0} × {1} are now on sale, use by {2}.", b.quantity, tr(b.productName), formatDate(b.expirationDate)),
          });
          close();
        },
      },
    );
  return (
    <Modal opened onClose={close} title={t("Receive {0}", tr(batch.productName))} centered radius="lg">
      <Stack>
        <Text fz="sm" c="dimmed">
          {t("Count what arrived and copy the use-by date from the packaging. Leave the date empty to use this aisle's usual shelf life.")}
        </Text>
        <NumberInput
          label={t("Quantity received")}
          description={t("Ordered: {0}", batch.quantity)}
          placeholder={String(batch.quantity)}
          min={1}
          value={qty}
          onChange={setQty}
          data-autofocus
        />
        <TextInput
          type="date"
          label={t("Use-by date")}
          min={today()}
          value={date}
          onChange={(e) => setDate(e.currentTarget.value)}
        />
        <Group justify="flex-end">
          <Button variant="subtle" color="gray" onClick={close}>
            {t("Cancel")}
          </Button>
          <Button leftSection={<IconPackageImport size={16} />} loading={receive.isPending} onClick={submit}>
            {t("Put on sale")}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

function UploadStubModal({ opened, onClose }: { opened: boolean; onClose: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  return (
    <Modal opened={opened} onClose={onClose} title={t("Upload batches (.xlsx)")} centered>
      <Stack>
        <Alert color="blue" variant="light">
          {t("Bulk Excel import is coming soon (backend BK-20). For now this is a preview of the entry point — files aren't parsed yet.")}
        </Alert>
        <FileInput
          label={t("Spreadsheet")}
          placeholder={t("Choose .xlsx file")}
          accept=".xlsx"
          leftSection={<IconFileSpreadsheet size={16} />}
          value={file}
          onChange={setFile}
        />
        <Group justify="flex-end">
          <Button variant="subtle" onClick={onClose}>
            {t("Cancel")}
          </Button>
          <Button
            disabled={!file}
            onClick={() => {
              notifications.show({
                color: "blue",
                message: t("Upload accepted (stub) — parsing not implemented yet."),
              });
              setFile(null);
              onClose();
            }}
          >
            {t("Upload")}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

type StageFilter = BatchStage | "ALL";

export function BatchesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const [page, setPage] = useState(0);
  const [stage, setStage] = useState<StageFilter>("ALL");
  const { data, isLoading, isError } = useBatches(page, 15, stage === "ALL" ? undefined : stage);
  const { data: productsPage } = useProducts({}, 0, 200);
  const createBatch = useCreateBatch();
  const setStatus = useSetBatchStatus();
  const deleteBatch = useDeleteBatch();
  const writeOff = useWriteOffBatch();
  const crud = useCrud<Batch>();
  const [uploadOpen, uploadHandlers] = useDisclosure(false);
  const [receiving, setReceiving] = useState<Batch | null>(null);
  const [writingOff, setWritingOff] = useState<Batch | null>(null);

  const productOptions = useMemo(
    () => (productsPage?.content ?? []).map((p) => ({ value: String(p.id), label: tr(p.name) })),
    [productsPage],
  );

  const submit = async (values: FormValues) => {
    const body: BatchRequest = {
      productId: Number(values.productId),
      quantity: Number(values.quantity),
      purchasePrice: Number(values.purchasePrice),
      expirationDate: String(values.expirationDate ?? ""),
    };
    await createBatch.mutateAsync(body);
    notifications.show({ color: "green", message: t("Batch added — stock updated") });
  };

  const confirmDelete = () => {
    if (!crud.confirmTarget) return;
    deleteBatch.mutate(crud.confirmTarget.id, {
      onSuccess: () => notifications.show({ color: "green", message: t("Batch deleted") }),
    });
    crud.setConfirmTarget(null);
  };

  const confirmWriteOff = () => {
    if (!writingOff) return;
    writeOff.mutate(writingOff.id, {
      onSuccess: (b) =>
        notifications.show({ color: "gray", message: t("{0} × {1} written off as waste", b.wasteQuantity, tr(b.productName)) }),
    });
    setWritingOff(null);
  };

  const rows = data?.content ?? [];

  return (
    <Container size="xl" py="md">
      <PageHeader
        eyebrow={t("Stock")}
        title={t("Batches")}
        subtitle={t("Every delivery, from the order to the shelf to the bin.")}
        actions={
          <Group>
            <Button variant="default" leftSection={<IconFileSpreadsheet size={16} />} onClick={uploadHandlers.open}>
              {t("Upload .xlsx")}
            </Button>
            <Button variant="light" component={Link} to="/staff/restock" leftSection={<IconTruckDelivery size={16} />}>
              {t("Order stock")}
            </Button>
            <Button leftSection={<IconPlus size={16} />} onClick={crud.openCreate}>
              {t("New batch")}
            </Button>
          </Group>
        }
      />

      <Group justify="space-between" mb="md" wrap="wrap">
        <SegmentedControl
          value={stage}
          onChange={(v) => {
            setStage(v as StageFilter);
            setPage(0);
          }}
          radius="xl"
          data={[
            { value: "ALL", label: t("All") },
            { value: "ORDERED", label: t("Ordered") },
            { value: "IN_STOCK", label: t("In stock") },
            { value: "WRITTEN_OFF", label: t("Written off") },
          ]}
        />
        <Text fz="sm" c="dimmed">
          {stage === "ALL" ? t("Newest first") : STAGES[stage].hint}
        </Text>
      </Group>

      <Box className="surface" p={0} style={{ overflow: "hidden" }}>
        {isLoading ? (
          <Center py={60}>
            <Loader />
          </Center>
        ) : isError ? (
          <Alert color="red" m="md">
            {t("Couldn't load batches.")}
          </Alert>
        ) : rows.length === 0 ? (
          <Text c="dimmed" ta="center" py={60}>
            {stage === "ORDERED" ? t("Nothing on order. Restock suggestions can fill this up.") : t("No batches here.")}
          </Text>
        ) : (
          <Table.ScrollContainer minWidth={980}>
            <Table verticalSpacing="sm" highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>{t("Product")}</Table.Th>
                  <Table.Th>{t("Stage")}</Table.Th>
                  <Table.Th ta="right">{t("Quantity")}</Table.Th>
                  <Table.Th ta="right">{t("Cost each")}</Table.Th>
                  <Table.Th>{t("Use by / delivery")}</Table.Th>
                  <Table.Th>{t("Arrived")}</Table.Th>
                  <Table.Th>{t("Status")}</Table.Th>
                  <Table.Th w={150} />
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {rows.map((b) => (
                  <Table.Tr key={b.id} data-testid="batch-row" data-stage={b.stage}>
                    <Table.Td>
                      <Group gap="sm" wrap="nowrap">
                        <Thumb src={b.imageUrl} alt="" size={40} />
                        <div style={{ minWidth: 0 }}>
                          <Text fw={600} fz="sm" lineClamp={1}>
                            {tr(b.productName)}
                          </Text>
                          <Text fz="xs" c="dimmed">
                            #{b.id} · {tr(b.vendorName)}
                          </Text>
                        </div>
                      </Group>
                    </Table.Td>
                    <Table.Td style={{ minWidth: 112 }}>
                      <StageBadge stage={b.stage} />
                    </Table.Td>
                    <Table.Td ta="right">
                      <QuantityCell batch={b} />
                    </Table.Td>
                    <Table.Td ta="right">{formatMoney(b.purchasePrice)}</Table.Td>
                    <Table.Td>
                      <ExpiryCell batch={b} />
                    </Table.Td>
                    <Table.Td>
                      <Text fz="sm" c="dimmed">
                        {b.receivedAt ? formatDate(b.receivedAt) : "—"}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <StatusBadge status={b.status} />
                    </Table.Td>
                    <Table.Td>
                      <Group gap={6} justify="flex-end" wrap="nowrap">
                        {b.stage === "ORDERED" && (
                          <Button size="xs" leftSection={<IconPackageImport size={14} />} onClick={() => setReceiving(b)}>
                            {t("Receive")}
                          </Button>
                        )}
                        {b.stage === "IN_STOCK" && b.quantity > 0 && daysUntil(b.expirationDate) < 0 && (
                          <Button size="xs" color="red" variant="light" leftSection={<IconTrashX size={14} />} onClick={() => setWritingOff(b)}>
                            {t("Write off")}
                          </Button>
                        )}
                        <Menu position="bottom-end" withinPortal>
                          <Menu.Target>
                            <ActionIcon variant="subtle" color="gray" aria-label={t("Batch actions")}>
                              <IconDots size={16} />
                            </ActionIcon>
                          </Menu.Target>
                          <Menu.Dropdown>
                            {b.stage === "IN_STOCK" && b.quantity > 0 && (
                              <Menu.Item leftSection={<IconTrashX size={14} />} onClick={() => setWritingOff(b)}>
                                {t("Write off as waste")}
                              </Menu.Item>
                            )}
                            {b.stage !== "WRITTEN_OFF" && (
                              <Menu.Item
                                leftSection={b.status === "ACTIVE" ? <IconToggleLeft size={14} /> : <IconToggleRight size={14} />}
                                onClick={() =>
                                  setStatus.mutate({ id: b.id, status: b.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" })
                                }
                              >
                                {b.status === "ACTIVE" ? t("Hold back from sale") : t("Put back on sale")}
                              </Menu.Item>
                            )}
                            {isAdmin && (
                              <Menu.Item color="red" leftSection={<IconTrash size={14} />} onClick={() => crud.setConfirmTarget(b)}>
                                {t("Delete (admin)")}
                              </Menu.Item>
                            )}
                          </Menu.Dropdown>
                        </Menu>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}
      </Box>

      {(data?.totalPages ?? 1) > 1 && (
        <Group justify="center" mt="md">
          <Pagination total={data?.totalPages ?? 1} value={page + 1} onChange={(v) => setPage(v - 1)} />
        </Group>
      )}

      <ResourceFormModal
        opened={crud.formOpen}
        onClose={crud.closeForm}
        title={t("New batch (already in store)")}
        submitting={createBatch.isPending}
        onSubmit={submit}
        fields={[
          { name: "productId", label: t("Product"), type: "select", required: true, options: productOptions },
          { name: "quantity", label: t("Quantity"), type: "number", required: true, min: 1 },
          { name: "purchasePrice", label: t("Purchase price"), type: "number", required: true, min: 0 },
          { name: "expirationDate", label: t("Expiration date"), type: "date", required: true },
        ]}
        initialValues={{
          productId: null,
          quantity: null,
          purchasePrice: null,
          expirationDate: null,
        }}
      />

      <ReceiveModal batch={receiving} onClose={() => setReceiving(null)} />

      <ConfirmDialog
        opened={!!writingOff}
        onClose={() => setWritingOff(null)}
        onConfirm={confirmWriteOff}
        title={t("Write off batch")}
        message={
          writingOff
            ? t("Throw away the {0} × {1} left in batch #{2}? They come off sale and count as waste ({3} at cost).", writingOff.quantity, tr(writingOff.productName), writingOff.id, formatMoney(writingOff.quantity * writingOff.purchasePrice))
            : ""
        }
        confirmLabel={t("Write off")}
        loading={writeOff.isPending}
      />

      <ConfirmDialog
        opened={!!crud.confirmTarget}
        onClose={() => crud.setConfirmTarget(null)}
        onConfirm={confirmDelete}
        title={t("Delete batch")}
        message={t("Permanently delete this batch? This cannot be undone.")}
        confirmLabel={t("Delete")}
        loading={deleteBatch.isPending}
      />

      <UploadStubModal opened={uploadOpen} onClose={uploadHandlers.close} />

      <Group gap={6} mt="lg" c="dimmed">
        <IconCalendarDue size={14} />
        <Text fz="xs">
          {t("Stock is sold first-expiring-first. Units in their last three days go on a rescue deal in the shop automatically.")}
        </Text>
      </Group>
    </Container>
  );
}
