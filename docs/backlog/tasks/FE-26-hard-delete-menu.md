# FE-26: Hard-delete menu (ADMIN)

**Epic:** FE-E5 — Admin
**Depends on:** FE-25, FE-19, FE-21, FE-22

## Goal
A dedicated admin-only area for true hard deletes across catalog, inventory, and users — separated
from everyday soft-delete so the destructive action is deliberate.

## Build
- `pages/admin/HardDeletePage.tsx` at `/admin/hard-delete`: tabs or sections for categories, product
  types, products, vendors, batches, users.
- Each row has a hard-delete action behind `ConfirmDialog` (type-to-confirm or explicit warning).

## Mock API
- `DELETE /category/{id}`, `/product-type/{id}`, `/product/{id}`, `/vendor/{id}`, `/batch/{id}`,
  `/users/{id}` — all ADMIN-only.

## Data / state
- Reuses the resource list hooks; hard-delete mutations invalidate the relevant lists.

## Acceptance
- [ ] Only ADMIN can reach the page (guarded).
- [ ] Hard delete removes the row for real after explicit confirmation.

## Notes
Keeps hard delete (ADMIN) visually and structurally distinct from soft delete (STAFF status toggle),
matching the backend policy.
