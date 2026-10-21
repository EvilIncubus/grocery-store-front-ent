import { useMemo } from "react";
import { Button, Group, NumberInput, Paper, Select } from "@mantine/core";
import { IconFilterOff } from "@tabler/icons-react";
import type { ProductFilters } from "@/types";
import { useCategoryTree, useVendors } from "@/api/catalog";

interface Props {
  value: ProductFilters;
  onChange: (next: ProductFilters) => void;
}

const toOption = (x: { id: number; name: string }) => ({
  value: String(x.id),
  label: x.name,
});

/** Storefront filter bar: category → product-type cascade, vendor, price range. */
export function FilterBar({ value, onChange }: Props) {
  const { data: tree } = useCategoryTree();
  const { data: vendors } = useVendors();

  const categoryOptions = useMemo(() => (tree ?? []).map(toOption), [tree]);

  const productTypeOptions = useMemo(() => {
    if (!tree) return [];
    const source =
      value.categoryId !== undefined
        ? tree.find((c) => c.id === value.categoryId)?.productTypes ?? []
        : tree.flatMap((c) => c.productTypes);
    return source.map(toOption);
  }, [tree, value.categoryId]);

  const vendorOptions = useMemo(() => (vendors ?? []).map(toOption), [vendors]);

  const priceInvalid =
    value.minPrice !== undefined &&
    value.maxPrice !== undefined &&
    value.minPrice > value.maxPrice;

  const patch = (p: Partial<ProductFilters>) => onChange({ ...value, ...p });

  const hasFilters =
    value.categoryId !== undefined ||
    value.productTypeId !== undefined ||
    value.vendorId !== undefined ||
    value.minPrice !== undefined ||
    value.maxPrice !== undefined;

  return (
    <Paper withBorder p="md" radius="md" mb="md">
      <Group align="flex-end" gap="sm">
        <Select
          label="Category"
          placeholder="All categories"
          data={categoryOptions}
          value={value.categoryId !== undefined ? String(value.categoryId) : null}
          clearable
          searchable
          w={180}
          onChange={(v) =>
            // changing category clears a now-possibly-invalid product type
            patch({
              categoryId: v ? Number(v) : undefined,
              productTypeId: undefined,
            })
          }
        />
        <Select
          label="Product type"
          placeholder="All types"
          data={productTypeOptions}
          value={value.productTypeId !== undefined ? String(value.productTypeId) : null}
          clearable
          searchable
          w={180}
          onChange={(v) => patch({ productTypeId: v ? Number(v) : undefined })}
        />
        <Select
          label="Vendor"
          placeholder="All vendors"
          data={vendorOptions}
          value={value.vendorId !== undefined ? String(value.vendorId) : null}
          clearable
          searchable
          w={180}
          onChange={(v) => patch({ vendorId: v ? Number(v) : undefined })}
        />
        <NumberInput
          label="Min price"
          placeholder="0"
          min={0}
          w={120}
          value={value.minPrice ?? ""}
          error={priceInvalid}
          onChange={(v) =>
            patch({ minPrice: v === "" ? undefined : Number(v) })
          }
        />
        <NumberInput
          label="Max price"
          placeholder="Any"
          min={0}
          w={120}
          value={value.maxPrice ?? ""}
          error={priceInvalid ? "Max < min" : undefined}
          onChange={(v) =>
            patch({ maxPrice: v === "" ? undefined : Number(v) })
          }
        />
        <Button
          variant="subtle"
          color="gray"
          leftSection={<IconFilterOff size={16} />}
          disabled={!hasFilters}
          onClick={() => onChange({})}
        >
          Clear
        </Button>
      </Group>
    </Paper>
  );
}
