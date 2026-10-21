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
        notifications.show({ color: "green", message: `${target.label} deleted` }),
      onError: () => notifications.show({ color: "red", message: `Couldn't delete ${noun}` }),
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
  if (error) return <Alert color="red">Couldn't load {noun}s.</Alert>;

  return (
    <Card withBorder radius="md" padding="lg">
      <Table verticalSpacing="sm" highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th style={{ width: 70 }}>ID</Table.Th>
            <Table.Th>Item</Table.Th>
            <Table.Th style={{ width: 120 }} />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={3}>
                <Text c="dimmed" size="sm" ta="center" py="md">
                  No {noun}s.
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
                  Delete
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
        title={`Hard-delete ${noun}`}
        message={`Permanently delete "${target?.label}" (#${target?.id})? This bypasses soft-delete and cannot be undone.`}
        confirmLabel="Hard delete"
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
        <Title order={2}>Hard delete</Title>
        <Alert color="orange" icon={<IconAlertTriangle size={18} />} title="Destructive area">
          These actions permanently remove records — they are not the everyday soft-delete (status
          toggle). Use with care; deletions cannot be undone.
        </Alert>

        <Tabs defaultValue="categories" keepMounted={false}>
          <Tabs.List>
            <Tabs.Tab value="categories">Categories</Tabs.Tab>
            <Tabs.Tab value="product-types">Product types</Tabs.Tab>
            <Tabs.Tab value="products">Products</Tabs.Tab>
            <Tabs.Tab value="vendors">Vendors</Tabs.Tab>
            <Tabs.Tab value="batches">Batches</Tabs.Tab>
            <Tabs.Tab value="users">Users</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="categories" pt="md">
            <HardDeleteSection
              noun="category"
              loading={categories.isLoading}
              error={categories.isError}
              deleteMutation={categoryDelete}
              rows={(categories.data ?? []).map((c) => ({ id: c.id, label: c.name }))}
            />
          </Tabs.Panel>

          <Tabs.Panel value="product-types" pt="md">
            <HardDeleteSection
              noun="product type"
              loading={productTypes.isLoading}
              error={productTypes.isError}
              deleteMutation={productTypeDelete}
              rows={(productTypes.data ?? []).map((t) => ({ id: t.id, label: t.name }))}
            />
          </Tabs.Panel>

          <Tabs.Panel value="products" pt="md">
            <HardDeleteSection
              noun="product"
              loading={products.isLoading}
              error={products.isError}
              deleteMutation={productDelete}
              page={productPage}
              totalPages={products.data?.totalPages ?? 1}
              onPageChange={setProductPage}
              rows={(products.data?.content ?? []).map((p) => ({
                id: p.id,
                label: p.name,
                sublabel: formatMoney(p.price),
              }))}
            />
          </Tabs.Panel>

          <Tabs.Panel value="vendors" pt="md">
            <HardDeleteSection
              noun="vendor"
              loading={vendors.isLoading}
              error={vendors.isError}
              deleteMutation={vendorDelete}
              rows={(vendors.data ?? []).map((v) => ({ id: v.id, label: v.name }))}
            />
          </Tabs.Panel>

          <Tabs.Panel value="batches" pt="md">
            <HardDeleteSection
              noun="batch"
              loading={batches.isLoading}
              error={batches.isError}
              deleteMutation={batchDelete}
              page={batchPage}
              totalPages={batches.data?.totalPages ?? 1}
              onPageChange={setBatchPage}
              rows={(batches.data?.content ?? []).map((b) => ({
                id: b.id,
                label: `Batch #${b.id}`,
                sublabel: `Qty ${b.quantity} · expires ${formatDate(b.expirationDate)}`,
              }))}
            />
          </Tabs.Panel>

          <Tabs.Panel value="users" pt="md">
            <HardDeleteSection
              noun="user"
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
