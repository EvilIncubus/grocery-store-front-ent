# FE-22: Vendor management

**Epic:** FE-E4 — Manager / STAFF back-office
**Depends on:** FE-21

## Goal
STAFF manage vendors: list, create, edit, soft-delete.

## Build
- `pages/staff/VendorsPage.tsx` at `/staff/vendors` using the shared table/modal.
- Columns: name, status, actions.

## Mock API
- `GET /vendor`, `POST /vendor`, `PATCH /vendor/{id}`, `PATCH /vendor/{id}/status`.

## Data / state
- `useVendors()` + mutations.

## Acceptance
- [ ] List (active + inactive), create/edit, status toggle work.

## Notes
Simplest CRUD screen; validates that the shared components fit a minimal resource.
