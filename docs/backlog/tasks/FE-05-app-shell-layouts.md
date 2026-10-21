# FE-05: App shell + per-role layouts & navigation

**Epic:** FE-E0 — Foundation
**Depends on:** FE-04

## Goal
The navigation skeleton everything plugs into: a shared shell plus a layout per audience, with the
route tree wired and role-gated.

## Build
- `src/layouts/`: `PublicLayout` (storefront header), `CustomerLayout` (cart/orders/profile menu),
  `StaffLayout` (back-office nav), `AdminLayout` (back-office + hard-delete/users menu).
- Mantine `AppShell` (header + nav sidebar) shared across the back-office layouts.
- `src/App.tsx`: the full route tree with `ProtectedRoute`/`RoleRoute` wrapping customer/staff/admin
  branches. Placeholder pages for routes implemented in later tasks.
- A `NotFound` and a `Forbidden` page.

## Mock API
- None directly (uses AuthContext for the current role).

## Data / state
- Nav items derived from `role` (menu rendering refined in FE-12).

## Acceptance
- [ ] Each role sees its own nav; routes resolve to placeholders without errors.
- [ ] Guards from FE-04 apply across the tree.
- [ ] Layouts are responsive and themed via Mantine.

## Notes
Keep layouts dumb — they render nav + `<Outlet/>`. Menu contents get filled in per epic.
