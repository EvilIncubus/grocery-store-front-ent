# FE-27: Admin reuse of back-office with elevated actions

**Epic:** FE-E5 — Admin
**Depends on:** FE-26, FE-24

## Goal
Give ADMIN the full STAFF back-office plus elevated actions, without duplicating screens.

## Build
- Mount the FE-19…FE-24 back-office screens under the admin layout/menu too (shared components,
  admin routes).
- Surface elevated actions where role allows (e.g. hard-delete action visible to ADMIN inline on the
  resource tables; order corrections if in scope).
- Ensure the admin menu = staff menu + Users + Hard delete.

## Mock API
- Same endpoints as FE-19…FE-24 (+ hard-delete from FE-26).

## Data / state
- Role-aware action visibility inside the shared `ResourceTable`.

## Acceptance
- [ ] ADMIN sees and can use every staff screen plus Users and Hard delete.
- [ ] No screen is duplicated — staff/admin share components, gated by role.

## Notes
Final integration task: proves the role-gated nav + shared components hold together. Any backend gaps
found here (e.g. admin order corrections, BK-25) get fed back as backend tasks.
