import { t } from "@/i18n";
import { useState } from "react";
import { Badge, Button, Container, Group, Text, Title } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import type { CreateUserRequest, Role, Status, User } from "@/types";
import {
  useCreateUser,
  useDeleteUser,
  useSetUserStatus,
  useUpdateUser,
  useUsers,
  type UpdateUserBody,
} from "@/api/users";
import { useAuth } from "@/auth/AuthContext";
import { ResourceTable } from "@/components/admin/ResourceTable";
import {
  ResourceFormModal,
  type FieldConfig,
  type FormValues,
} from "@/components/admin/ResourceFormModal";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useCrud } from "./useCrud";

/** View-model: expose `isActive` as a `status` so the shared table's status column/toggle apply. */
type UserRow = User & { status: Status };

const ROLE_OPTIONS: { value: Role; label: string }[] = [
  { value: "CUSTOMER", label: t("Customer") },
  { value: "STAFF", label: t("Staff") },
  { value: "ADMIN", label: t("Admin") },
];

const ROLE_COLORS: Record<Role, string> = {
  CUSTOMER: "gray",
  STAFF: "blue",
  ADMIN: "grape",
};

export function UsersPage() {
  const { user: me } = useAuth();
  const [page, setPage] = useState(0);
  const { data, isLoading, isError } = useUsers(page);
  const create = useCreateUser();
  const update = useUpdateUser();
  const setStatus = useSetUserStatus();
  const hardDelete = useDeleteUser();
  const crud = useCrud<UserRow>();

  const rows: UserRow[] = (data?.content ?? []).map((u) => ({
    ...u,
    status: u.isActive ? "ACTIVE" : "INACTIVE",
  }));

  const submit = async (values: FormValues) => {
    if (crud.editing) {
      const body: UpdateUserBody = {
        firstName: String(values.firstName ?? ""),
        lastName: String(values.lastName ?? ""),
        phone: String(values.phone ?? ""),
        role: values.role as Role,
      };
      await update.mutateAsync({ id: crud.editing.id, body });
      notifications.show({ color: "green", message: t("User updated") });
    } else {
      const body: CreateUserRequest = {
        firstName: String(values.firstName ?? ""),
        lastName: String(values.lastName ?? ""),
        email: String(values.email ?? ""),
        password: String(values.password ?? ""),
        phone: String(values.phone ?? ""),
        role: values.role as Role,
      };
      try {
        await create.mutateAsync(body);
        notifications.show({ color: "green", message: t("User created") });
      } catch (e) {
        const s = (e as { response?: { status?: number } })?.response?.status;
        notifications.show({
          color: "red",
          message: s === 409 ? t("A user with that email already exists.") : t("Couldn't create user"),
        });
        throw e; // keep the modal open on failure
      }
    }
  };

  const toggleStatus = (row: UserRow) => {
    if (row.id === me?.id) {
      notifications.show({ color: "yellow", message: t("You can't block your own account.") });
      return;
    }
    setStatus.mutate(
      { id: row.id, isActive: !row.isActive },
      {
        onSuccess: () =>
          notifications.show({
            color: "green",
            message: row.isActive ? t("User blocked") : t("User unblocked"),
          }),
        onError: () => notifications.show({ color: "red", message: t("Couldn't change status") }),
      },
    );
  };

  const confirmDelete = () => {
    if (!crud.confirmTarget) return;
    hardDelete.mutate(crud.confirmTarget.id, {
      onSuccess: () => notifications.show({ color: "green", message: t("User deleted") }),
      onError: () => notifications.show({ color: "red", message: t("Couldn't delete user") }),
    });
    crud.setConfirmTarget(null);
  };

  const fields: FieldConfig[] = crud.editing
    ? [
        { name: "firstName", label: t("First name"), type: "text", required: true },
        { name: "lastName", label: t("Last name"), type: "text", required: true },
        { name: "phone", label: t("Phone"), type: "text" },
        { name: "role", label: t("Role"), type: "select", required: true, options: ROLE_OPTIONS },
      ]
    : [
        { name: "firstName", label: t("First name"), type: "text", required: true },
        { name: "lastName", label: t("Last name"), type: "text", required: true },
        { name: "email", label: t("Email"), type: "text", required: true },
        { name: "password", label: t("Temporary password"), type: "text", required: true },
        { name: "phone", label: t("Phone"), type: "text" },
        { name: "role", label: t("Role"), type: "select", required: true, options: ROLE_OPTIONS },
      ];

  const initialValues: FormValues = crud.editing
    ? {
        firstName: crud.editing.firstName,
        lastName: crud.editing.lastName,
        phone: crud.editing.phone ?? "",
        role: crud.editing.role,
      }
    : { firstName: "", lastName: "", email: "", password: "", phone: "", role: "CUSTOMER" };

  return (
    <Container size="lg" py="md">
      <Group justify="space-between" mb="md">
        <Title order={2}>{t("Users")}</Title>
        <Button leftSection={<IconPlus size={16} />} onClick={crud.openCreate}>
          {t("New user")}
        </Button>
      </Group>

      <ResourceTable<UserRow>
        rows={rows}
        loading={isLoading}
        error={isError}
        showStatus
        page={page}
        totalPages={data?.totalPages ?? 1}
        onPageChange={setPage}
        columns={[
          {
            header: t("Name"),
            render: (r) => (
              <Text fw={500}>
                {r.firstName} {r.lastName}
              </Text>
            ),
          },
          { header: t("Email"), render: (r) => <Text size="sm">{r.email}</Text> },
          {
            header: t("Role"),
            render: (r) => (
              <Badge color={ROLE_COLORS[r.role]} variant="light">
                {r.role}
              </Badge>
            ),
          },
        ]}
        onEdit={crud.openEdit}
        onToggleStatus={toggleStatus}
        onDelete={crud.setConfirmTarget}
        deleteLabel={t("Delete (admin)")}
        emptyMessage={t("No users yet.")}
      />

      <ResourceFormModal
        opened={crud.formOpen}
        onClose={crud.closeForm}
        title={crud.editing ? t("Edit user") : t("New user")}
        submitting={create.isPending || update.isPending}
        onSubmit={submit}
        fields={fields}
        initialValues={initialValues}
      />

      <ConfirmDialog
        opened={!!crud.confirmTarget}
        onClose={() => crud.setConfirmTarget(null)}
        onConfirm={confirmDelete}
        title={t("Delete user")}
        message={t("Permanently delete {0} {1}? This cannot be undone.", crud.confirmTarget?.firstName, crud.confirmTarget?.lastName)}
        confirmLabel={t("Delete")}
        loading={hardDelete.isPending}
      />
    </Container>
  );
}
