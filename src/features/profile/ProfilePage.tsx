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
  Title,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { useDisclosure } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import { IconEdit, IconPlus, IconTrash } from "@tabler/icons-react";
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
      firstName: (v) => (v.trim() ? null : "Required"),
      lastName: (v) => (v.trim() ? null : "Required"),
      phone: (v) => (v.trim() ? null : "Required"),
    },
  });

  const handleSubmit = form.onSubmit(async (values) => {
    setSaving(true);
    try {
      await updateProfile(values);
      notifications.show({ color: "green", message: "Profile updated" });
      form.resetDirty();
    } catch {
      notifications.show({ color: "red", message: "Couldn't update profile" });
    } finally {
      setSaving(false);
    }
  });

  return (
    <Card withBorder radius="md" padding="lg">
      <Title order={4} mb="md">
        My details
      </Title>
      <form onSubmit={handleSubmit}>
        <Stack>
          <TextInput label="Email" value={user?.email ?? ""} disabled readOnly />
          <Group grow>
            <TextInput label="First name" withAsterisk {...form.getInputProps("firstName")} />
            <TextInput label="Last name" withAsterisk {...form.getInputProps("lastName")} />
          </Group>
          <TextInput label="Phone" withAsterisk {...form.getInputProps("phone")} />
          <Group justify="flex-end">
            <Button type="submit" loading={saving} disabled={!form.isDirty()}>
              Save changes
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
      notifications.show({ color: "green", message: "Address updated" });
    } else {
      await createAddress.mutateAsync(body);
      notifications.show({ color: "green", message: "Address added" });
    }
  };

  const handleDelete = (a: Address) => {
    deleteAddress.mutate(a.id, {
      onSuccess: () => notifications.show({ color: "green", message: "Address removed" }),
    });
  };

  return (
    <Card withBorder radius="md" padding="lg">
      <Group justify="space-between" mb="md">
        <Title order={4}>Delivery addresses</Title>
        <Button size="xs" leftSection={<IconPlus size={16} />} onClick={openNew}>
          Add address
        </Button>
      </Group>

      {isLoading && <Loader />}
      {isError && <Alert color="red">Couldn't load addresses.</Alert>}
      {addresses && addresses.length === 0 && (
        <Text c="dimmed" size="sm">
          No addresses yet. Add one for checkout.
        </Text>
      )}

      <Stack gap="sm">
        {addresses?.map((a) => (
          <Group key={a.id} justify="space-between" wrap="nowrap">
            <Box>
              <Text>
                {a.street} {a.houseNumber}
                {a.apartment ? `, apt ${a.apartment}` : ""}
              </Text>
              <Text size="sm" c="dimmed">
                {a.city}, {a.postalCode}
              </Text>
            </Box>
            <Group gap="xs">
              <ActionIcon variant="subtle" aria-label="Edit address" onClick={() => openEdit(a)}>
                <IconEdit size={18} />
              </ActionIcon>
              <ActionIcon
                variant="subtle"
                color="red"
                aria-label="Delete address"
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
  return (
    <Container size="lg" py="md">
      <Title order={2} mb="md">
        Profile
      </Title>
      <Grid gap="lg">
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
