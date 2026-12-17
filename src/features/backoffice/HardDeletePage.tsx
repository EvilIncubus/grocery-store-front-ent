import { t, tr } from "@/i18n";
import { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Center,
  Container,
  Group,
  Loader,
  Pagination,
  Stack,
  Table,
  Tabs,
  Text,
  Title,
} from "@mantine/core";
import { IconAlertTriangle, IconTrash } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import type { UseMutationResult } from "@tanstack/react-query";
import { useCategories, useProducts, useProductTypes, useVendors } from "@/api/catalog";
import { categoryHooks, productHooks, productTypeHooks, vendorHooks } from "@/api/catalogAdmin";
import { useBatches, useDeleteBatch } from "@/api/batches";
import { useDeleteUser, useUsers } from "@/api/users";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { formatDate, formatMoney } from "@/lib/format";

interface DeletableRow {
  id: number;
  label: string;
  sublabel?: string;
}

interface SectionProps {
  rows: DeletableRow[];
  loading?: boolean;
  error?: boolean;
  /** Singular resource noun for the confirm copy, e.g. "category". */
  noun: string;
  deleteMutation: UseMutationResult<unknown, unknown, number>;
  page?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
}

/** One resource's hard-delete list: rows + per-row delete behind an explicit confirm. */
function HardDeleteSection({
  rows,
  loading,
  error,
  noun,
  deleteMutation,
  page = 0,
  totalPages = 1,
  onPageChange,
}: SectionProps) {
  const [target, setTarget] = useState<DeletableRow | null>(null);

  const confirm = () => {
    if (!target) return;
    deleteMutation.mutate(target.id, {
      onSuccess: () =>
        notifications.show({ color: "green", message: t("{0} deleted", target.label) }),
      onError: () => notifications.show({ color: "red", message: t("Couldn't delete {0}", noun) }),
    });
    setTarget(null);
  };

  if (loading) {
    return (
      <Center py="xl">
        <Loader />
      </Center>
    );
  }
  if (error) return <Alert color="red">{t("Couldn't load this list.")}</Alert>;

  return (
    <Card withBorder padding="lg">
      <Table verticalSpacing="sm" highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th style={{ width: 70 }}>{t("ID")}</Table.Th>
            <Table.Th>{t("Item")}</Table.Th>
            <Table.Th style={{ width: 120 }} />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={3}>
                <Text c="dimmed" size="sm" ta="center" py="md">
                  {t("Nothing of this kind.")}
                </Text>
              </Table.Td>
            </Table.Tr>
          )}
          {rows.map((r) => (
            <Table.Tr key={r.id}>
              <Table.Td>#{r.id}</Table.Td>
              <Table.Td>
                <Text fw={500}>{r.label}</Text>
                {r.sublabel && (
                  <Text c="dimmed" size="xs">
                    {r.sublabel}
                  </Text>
                )}
              </Table.Td>
              <Table.Td>
                <Button
                  size="xs"
                  color="red"
                  variant="light"
                  leftSection={<IconTrash size={14} />}
                  onClick={() => setTarget(r)}
                >
                  {t("Delete")}
                </Button>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>

      {totalPages > 1 && onPageChange && (
        <Group justify="center" mt="md">
          <Pagination total={totalPages} value={page + 1} onChange={(v) => onPageChange(v - 1)} />
        </Group>
      )}

      <ConfirmDialog
        opened={!!target}
        onClose={() => setTarget(null)}
        onConfirm={confirm}
        title={t("Hard-delete {0}", noun)}
        message={t("Permanently delete \"{0}\" (#{1})? This bypasses soft-delete and cannot be undone.", target?.label, target?.id)}
        confirmLabel={t("Hard delete")}
        loading={deleteMutation.isPending}
      />
    </Card>
  );
}

export function HardDeletePage() {
  const [productPage, setProductPage] = useState(0);
  const [batchPage, setBatchPage] = useState(0);
  const [userPage, setUserPage] = useState(0);

  const categories = useCategories();
  const productTypes = useProductTypes();
  const products = useProducts({}, productPage);
  const vendors = useVendors();
  const batches = useBatches(batchPage);
  const users = useUsers(userPage);

  const categoryDelete = categoryHooks.useHardDelete();
  const productTypeDelete = productTypeHooks.useHardDelete();
  const productDelete = productHooks.useHardDelete();
  const vendorDelete = vendorHooks.useHardDelete();
  const batchDelete = useDeleteBatch();
  const userDelete = useDeleteUser();

  return (
    <Container size="lg" py="md">
      <Stack gap="md">
        <Title order={2}>{t("Hard delete")}</Title>
        <Alert color="orange" icon={<IconAlertTriangle size={18} />} title={t("Destructive area")}>
          {t("These actions permanently remove records — they are not the everyday soft-delete (status toggle). Use with care; deletions cannot be undone.")}
        </Alert>

        <Tabs defaultValue="categories" keepMounted={false}>
          <Tabs.List>
            <Tabs.Tab value="categories">{t("Categories")}</Tabs.Tab>
            <Tabs.Tab value="product-types">{t("Product types")}</Tabs.Tab>
            <Tabs.Tab value="products">{t("Products")}</Tabs.Tab>
            <Tabs.Tab value="vendors">{t("Vendors")}</Tabs.Tab>
            <Tabs.Tab value="batches">{t("Batches")}</Tabs.Tab>
            <Tabs.Tab value="users">{t("Users")}</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="categories" pt="md">
            <HardDeleteSection
              noun={t("category")}
              loading={categories.isLoading}
              error={categories.isError}
              deleteMutation={categoryDelete}
              rows={(categories.data ?? []).map((c) => ({ id: c.id, label: tr(c.name) }))}
            />
          </Tabs.Panel>

          <Tabs.Panel value="product-types" pt="md">
            <HardDeleteSection
              noun={t("product type")}
              loading={productTypes.isLoading}
              error={productTypes.isError}
              deleteMutation={productTypeDelete}
              rows={(productTypes.data ?? []).map((t) => ({ id: t.id, label: tr(t.name) }))}
            />
          </Tabs.Panel>

          <Tabs.Panel value="products" pt="md">
            <HardDeleteSection
              noun={t("product")}
              loading={products.isLoading}
              error={products.isError}
              deleteMutation={productDelete}
              page={productPage}
              totalPages={products.data?.totalPages ?? 1}
              onPageChange={setProductPage}
              rows={(products.data?.content ?? []).map((p) => ({
                id: p.id,
                label: tr(p.name),
                sublabel: formatMoney(p.price),
              }))}
            />
          </Tabs.Panel>

          <Tabs.Panel value="vendors" pt="md">
            <HardDeleteSection
              noun={t("vendor")}
              loading={vendors.isLoading}
              error={vendors.isError}
              deleteMutation={vendorDelete}
              rows={(vendors.data ?? []).map((v) => ({ id: v.id, label: tr(v.name) }))}
            />
          </Tabs.Panel>

          <Tabs.Panel value="batches" pt="md">
            <HardDeleteSection
              noun={t("batch")}
              loading={batches.isLoading}
              error={batches.isError}
              deleteMutation={batchDelete}
              page={batchPage}
              totalPages={batches.data?.totalPages ?? 1}
              onPageChange={setBatchPage}
              rows={(batches.data?.content ?? []).map((b) => ({
                id: b.id,
                label: t("Batch #{0}", b.id),
                sublabel: t("Qty {0} · expires {1}", b.quantity, formatDate(b.expirationDate)),
              }))}
            />
          </Tabs.Panel>

          <Tabs.Panel value="users" pt="md">
            <HardDeleteSection
              noun={t("user")}
              loading={users.isLoading}
              error={users.isError}
              deleteMutation={userDelete}
              page={userPage}
              totalPages={users.data?.totalPages ?? 1}
              onPageChange={setUserPage}
              rows={(users.data?.content ?? []).map((u) => ({
                id: u.id,
                label: `${u.firstName} ${u.lastName}`,
                sublabel: u.email,
              }))}
            />
          </Tabs.Panel>
        </Tabs>
      </Stack>
    </Container>
  );
}
