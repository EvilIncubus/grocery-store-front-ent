# FE-20: Product-type management

**Epic:** FE-E4 — Manager / STAFF back-office
**Depends on:** FE-19

## Goal
STAFF manage product types (each belongs to a category): list, create, edit, soft-delete.

## Build
- `pages/staff/ProductTypesPage.tsx` at `/staff/product-types` using the shared table/modal.
- Category select in the create/edit form; filter list by category.

## Mock API
- `GET /product-type?categoryId=`, `POST /product-type`, `PATCH /product-type/{id}`,
  `PATCH /product-type/{id}/status`.

## Data / state
- `useProductTypes(categoryId)` + mutations.

## Acceptance
- [ ] List (active + inactive) filterable by category.
- [ ] Create/edit (with category) and status toggle work.

## Notes
Thin wrapper over the FE-18 components; only the field config + category filter differ.
