# FE-25: User management (ADMIN)

**Epic:** FE-E5 — Admin
**Depends on:** FE-18

## Goal
ADMIN manage users: list, create a user with any role, block/unblock (soft delete), edit.

## Build
- `pages/admin/UsersPage.tsx` at `/admin/users` using the shared table/modal.
- Columns: name, email, role, active status, actions (edit, block/unblock).
- Create form: firstName, lastName, email, password, phone, **role select** (CUSTOMER/STAFF/ADMIN).

## Mock API
- `GET /users`, `POST /users` (honors role), `PATCH /users/{id}`, `PATCH /users/{id}/status`.

## Data / state
- `useUsers()` + mutations.

## Acceptance
- [ ] List shows all users (no password field anywhere).
- [ ] Admin creates a STAFF/ADMIN user; block/unblock toggles active status.

## Notes
Backend **BK-22** (admin user management) + **BK-30** (no password in responses). Only ADMIN reaches
this route.
