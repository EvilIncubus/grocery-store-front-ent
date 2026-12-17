import { t } from "@/i18n";
import { useEffect } from "react";
import {
  Button,
  Group,
  Modal,
  NumberInput,
  Select,
  Stack,
  Textarea,
  TextInput,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { DateInput } from "@mantine/dates";

export type FieldType = "text" | "textarea" | "number" | "select" | "date";

export interface FieldConfig {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  min?: number;
  options?: { value: string; label: string }[];
  /** For select fields: narrows the choices based on current form values (cascades). */
  dependsOn?: (values: Record<string, unknown>) => { value: string; label: string }[];
}

export type FormValues = Record<string, string | number | null>;

interface Props {
  opened: boolean;
  onClose: () => void;
  title: string;
  fields: FieldConfig[];
  initialValues: FormValues;
  onSubmit: (values: FormValues) => Promise<unknown>;
  submitting?: boolean;
}

/** Generic create/edit modal driven by a field config. Powers FE-19…FE-23. */
export function ResourceFormModal({
  opened,
  onClose,
  title,
  fields,
  initialValues,
  onSubmit,
  submitting,
}: Props) {
  const form = useForm<FormValues>({
    initialValues,
    validate: Object.fromEntries(
      fields
        .filter((f) => f.required)
        .map((f) => [
          f.name,
          (v: unknown) =>
            v === "" || v === null || v === undefined ? t("Required") : null,
        ]),
    ),
  });

  useEffect(() => {
    if (opened) form.setValues(initialValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened, initialValues]);

  const handleSubmit = form.onSubmit(async (values) => {
    await onSubmit(values);
    onClose();
  });

  return (
    <Modal opened={opened} onClose={onClose} title={title} centered>
      <form onSubmit={handleSubmit}>
        <Stack>
          {fields.map((f) => {
            const common = {
              label: f.label,
              placeholder: f.placeholder,
              withAsterisk: f.required,
              ...form.getInputProps(f.name),
            };
            if (f.type === "textarea") return <Textarea key={f.name} autosize minRows={2} {...common} />;
            if (f.type === "number")
              return (
                <NumberInput
                  key={f.name}
                  min={f.min ?? 0}
                  {...common}
                  onChange={(v) => form.setFieldValue(f.name, v === "" ? null : Number(v))}
                />
              );
            if (f.type === "date")
              return (
                <DateInput
                  key={f.name}
                  valueFormat="YYYY-MM-DD"
                  {...common}
                  value={(common.value as string) || null}
                  onChange={(v) => form.setFieldValue(f.name, v)}
                />
              );
            if (f.type === "select") {
              const options = f.dependsOn ? f.dependsOn(form.values) : f.options ?? [];
              return (
                <Select
                  key={f.name}
                  data={options}
                  searchable
                  {...common}
                  value={common.value != null ? String(common.value) : null}
                  onChange={(v) => form.setFieldValue(f.name, v)}
                />
              );
            }
            return <TextInput key={f.name} {...common} />;
          })}
          <Group justify="flex-end" mt="sm">
            <Button variant="subtle" onClick={onClose} type="button">
              {t("Cancel")}
            </Button>
            <Button type="submit" loading={submitting}>
              {t("Save")}
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
