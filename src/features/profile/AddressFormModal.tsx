import { t } from "@/i18n";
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
      city: (v) => (v.trim() ? null : t("Required")),
      street: (v) => (v.trim() ? null : t("Required")),
      houseNumber: (v) => (v.trim() ? null : t("Required")),
      postalCode: (v) => (v.trim() ? null : t("Required")),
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
    <Modal opened={opened} onClose={onClose} title={initial ? t("Edit address") : t("Add address")} centered>
      <form onSubmit={handleSubmit}>
        <Stack>
          <TextInput label={t("City")} data-testid="address-city" withAsterisk {...form.getInputProps("city")} />
          <TextInput label={t("Street")} data-testid="address-street" withAsterisk {...form.getInputProps("street")} />
          <Group grow>
            <TextInput label={t("House number")} data-testid="address-house" withAsterisk {...form.getInputProps("houseNumber")} />
            <TextInput label={t("Apartment")} data-testid="address-apartment" {...form.getInputProps("apartment")} />
          </Group>
          <TextInput label={t("Postal code")} data-testid="address-postal" withAsterisk {...form.getInputProps("postalCode")} />
          <Group justify="flex-end" mt="sm">
            <Button variant="subtle" onClick={onClose} type="button">
              {t("Cancel")}
            </Button>
            <Button type="submit" loading={submitting} data-testid="address-save">
              {t("Save")}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
