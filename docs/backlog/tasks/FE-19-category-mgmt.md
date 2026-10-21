# FE-19: Category management

**Epic:** FE-E4 — Manager / STAFF back-office
**Depends on:** FE-18

## Goal
STAFF manage categories: list (active + inactive), create, edit, and soft-delete (toggle status).

## Build
- `pages/staff/CategoriesPage.tsx` at `/staff/categories` using `ResourceTable` + `ResourceFormModal`.
- Columns: name, description, status badge, actions (edit, activate/deactivate).

## Mock API
- `GET /category`, `POST /category`, `PATCH /category/{id}`, `PATCH /category/{id}/status`.

## Data / state
- `useCategories()`, create/update/status-toggle mutations invalidating the list.

## Acceptance
- [ ] List shows active + inactive, inactive grayed out.
- [ ] Create/edit work; deactivate sets INACTIVE, reactivate sets ACTIVE.

## Notes
Soft-delete = status toggle (non-admin). Hard delete lives in the admin menu (FE-26).
