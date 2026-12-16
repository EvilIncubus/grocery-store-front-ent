import { useEffect } from "react";
import { Button, Group, Modal, Stack, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import type { Address, AddressRequest } from "@/types";

interface Props {
  opened: boolean;
  onClose: () => void;
  onSubmit: (body: AddressRequest) => Promise<unknown>;
  initial?: Address | null;
  submitting?: boolean;
}

const empty: AddressRequest = {
  city: "",
  street: "",
  houseNumber: "",
  apartment: "",
  postalCode: "",
};

/** Add/edit address dialog. Reused by Profile (FE-17) and Checkout (FE-14). */
export function AddressFormModal({ opened, onClose, onSubmit, initial, submitting }: Props) {
  const form = useForm<AddressRequest>({
    initialValues: empty,
    validate: {
      city: (v) => (v.trim() ? null : "Required"),
      street: (v) => (v.trim() ? null : "Required"),
      houseNumber: (v) => (v.trim() ? null : "Required"),
      postalCode: (v) => (v.trim() ? null : "Required"),
    },
  });

  // Reset values whenever the dialog opens for a new target.
  useEffect(() => {
    if (opened) {
      form.setValues(
        initial
          ? {
              city: initial.city,
              street: initial.street,
              houseNumber: initial.houseNumber,
              apartment: initial.apartment ?? "",
              postalCode: initial.postalCode,
            }
          : empty,
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened, initial]);

  const handleSubmit = form.onSubmit(async (values) => {
    await onSubmit(values);
    onClose();
  });

  return (
    <Modal opened={opened} onClose={onClose} title={initial ? "Edit address" : "Add address"} centered>
      <form onSubmit={handleSubmit}>
        <Stack>
          <TextInput label="City" data-testid="address-city" withAsterisk {...form.getInputProps("city")} />
          <TextInput label="Street" data-testid="address-street" withAsterisk {...form.getInputProps("street")} />
          <Group grow>
            <TextInput label="House number" data-testid="address-house" withAsterisk {...form.getInputProps("houseNumber")} />
            <TextInput label="Apartment" data-testid="address-apartment" {...form.getInputProps("apartment")} />
          </Group>
          <TextInput label="Postal code" data-testid="address-postal" withAsterisk {...form.getInputProps("postalCode")} />
          <Group justify="flex-end" mt="sm">
            <Button variant="subtle" onClick={onClose} type="button">
              Cancel
            </Button>
            <Button type="submit" loading={submitting} data-testid="address-save">
              Save
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
