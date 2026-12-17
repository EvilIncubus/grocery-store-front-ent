import { t } from "@/i18n";
import { useState } from "react";
import {
  ActionIcon,
  Alert,
  Box,
  Button,
  Card,
  Container,
  Grid,
  Group,
  Loader,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
} from "@mantine/core";
import { PageHeader } from "@/components/layout/PageHeader";
import { useForm } from "@mantine/form";
import { useDisclosure } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import { IconEdit, IconMapPin, IconPlus, IconTrash, IconUser } from "@tabler/icons-react";
import type { Address, AddressRequest } from "@/types";
import { useAuth } from "@/auth/AuthContext";
import {
  useAddresses,
  useCreateAddress,
  useDeleteAddress,
  useUpdateAddress,
} from "@/api/addresses";
import { AddressFormModal } from "./AddressFormModal";

interface ProfileValues {
  firstName: string;
  lastName: string;
  phone: string;
}

function ProfileDetails() {
  const { user, updateProfile } = useAuth();
  const [saving, setSaving] = useState(false);

  const form = useForm<ProfileValues>({
    initialValues: {
      firstName: user?.firstName ?? "",
      lastName: user?.lastName ?? "",
      phone: user?.phone ?? "",
    },
    validate: {
      firstName: (v) => (v.trim() ? null : t("Required")),
      lastName: (v) => (v.trim() ? null : t("Required")),
      phone: (v) => (v.trim() ? null : t("Required")),
    },
  });

  const handleSubmit = form.onSubmit(async (values) => {
    setSaving(true);
    try {
      await updateProfile(values);
      notifications.show({ color: "forest", message: t("Profile updated") });
      form.resetDirty();
    } catch {
      notifications.show({ color: "red", message: t("Couldn't update profile") });
    } finally {
      setSaving(false);
    }
  });

  return (
    <Card withBorder padding="xl" h="100%">
      <Group gap="sm" mb="lg">
        <ThemeIcon size={40} radius="xl" color="forest" variant="light">
          <IconUser size={20} />
        </ThemeIcon>
        <Text fw={700} fz="lg">
          {t("My details")}
        </Text>
      </Group>
      <form onSubmit={handleSubmit}>
        <Stack>
          <TextInput label={t("Email")} value={user?.email ?? ""} disabled readOnly />
          <Group grow>
            <TextInput label={t("First name")} withAsterisk {...form.getInputProps("firstName")} />
            <TextInput label={t("Last name")} withAsterisk {...form.getInputProps("lastName")} />
          </Group>
          <TextInput label={t("Phone")} withAsterisk {...form.getInputProps("phone")} />
          <Group justify="flex-end">
            <Button type="submit" loading={saving} disabled={!form.isDirty()}>
              {t("Save changes")}
            </Button>
          </Group>
        </Stack>
      </form>
    </Card>
  );
}

function AddressBook() {
  const { data: addresses, isLoading, isError } = useAddresses();
  const createAddress = useCreateAddress();
  const updateAddress = useUpdateAddress();
  const deleteAddress = useDeleteAddress();
  const [opened, { open, close }] = useDisclosure(false);
  const [editing, setEditing] = useState<Address | null>(null);

  const openNew = () => {
    setEditing(null);
    open();
  };
  const openEdit = (a: Address) => {
    setEditing(a);
    open();
  };

  const handleSubmit = async (body: AddressRequest) => {
    if (editing) {
      await updateAddress.mutateAsync({ id: editing.id, body });
      notifications.show({ color: "forest", message: t("Address updated") });
    } else {
      await createAddress.mutateAsync(body);
      notifications.show({ color: "forest", message: t("Address added") });
    }
  };

  const handleDelete = (a: Address) => {
    deleteAddress.mutate(a.id, {
      onSuccess: () => notifications.show({ color: "forest", message: t("Address removed") }),
    });
  };

  return (
    <Card withBorder padding="xl" h="100%">
      <Group justify="space-between" mb="lg">
        <Group gap="sm">
          <ThemeIcon size={40} radius="xl" color="tangerine" variant="light">
            <IconMapPin size={20} />
          </ThemeIcon>
          <Text fw={700} fz="lg">
            {t("Delivery addresses")}
          </Text>
        </Group>
        <Button variant="light" leftSection={<IconPlus size={16} />} onClick={openNew}>
          {t("Add address")}
        </Button>
      </Group>

      {isLoading && <Loader />}
      {isError && <Alert color="red">{t("Couldn't load addresses.")}</Alert>}
      {addresses && addresses.length === 0 && (
        <Text c="dimmed" size="sm">
          {t("No addresses yet. Add one for checkout.")}
        </Text>
      )}

      <Stack gap="sm">
        {addresses?.map((a) => (
          <Group
            key={a.id}
            justify="space-between"
            wrap="nowrap"
            p="md"
            style={{ border: "1px solid var(--mantine-color-default-border)", borderRadius: 18 }}
          >
            <Box>
              <Text fw={600}>
                {a.street} {a.houseNumber}
                {a.apartment ? t(", apt {0}", a.apartment) : ""}
              </Text>
              <Text size="sm" c="dimmed">
                {a.city}, {a.postalCode}
              </Text>
            </Box>
            <Group gap="xs">
              <ActionIcon variant="subtle" aria-label={t("Edit address")} onClick={() => openEdit(a)}>
                <IconEdit size={18} />
              </ActionIcon>
              <ActionIcon
                variant="subtle"
                color="red"
                aria-label={t("Delete address")}
                onClick={() => handleDelete(a)}
              >
                <IconTrash size={18} />
              </ActionIcon>
            </Group>
          </Group>
        ))}
      </Stack>

      <AddressFormModal
        opened={opened}
        onClose={close}
        onSubmit={handleSubmit}
        initial={editing}
        submitting={createAddress.isPending || updateAddress.isPending}
      />
    </Card>
  );
}

export function ProfilePage() {
  const { user } = useAuth();
  return (
    <Container size="lg" py={48}>
      <PageHeader
        eyebrow={t("Your account")}
        title={<>{t("Hello")}{user?.firstName ? ", " : ""}<em>{user?.firstName ?? t("there")}</em></>}
        subtitle={t("Keep your details and delivery addresses up to date.")}
      />
      <Grid gap="xl">
        <Grid.Col span={{ base: 12, md: 6 }}>
          <ProfileDetails />
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 6 }}>
          <AddressBook />
        </Grid.Col>
      </Grid>
    </Container>
  );
}
