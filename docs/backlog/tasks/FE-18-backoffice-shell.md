# FE-18: Back-office shell + dashboard

**Epic:** FE-E4 — Manager / STAFF back-office
**Depends on:** FE-05

## Goal
The STAFF landing area and the reusable building blocks the back-office CRUD screens all share.

## Build
- `pages/staff/DashboardPage.tsx` at `/staff`: simple counts (products, categories, open orders) from
  existing list endpoints.
- `components/admin/ResourceTable.tsx`: a generic Mantine table (columns, status badge, row actions,
  pagination) reused by FE-19…FE-22.
- `components/admin/ResourceFormModal.tsx`: a generic create/edit modal driven by a field config.
- `components/admin/ConfirmDialog.tsx`: shared confirm for destructive actions.

## Mock API
- Read endpoints for the dashboard counts.

## Data / state
- Generic hooks pattern for list/create/update/status-toggle per resource.

## Acceptance
- [ ] `/staff` shows a dashboard with live counts.
- [ ] `ResourceTable`/`ResourceFormModal` are generic enough to drive the next four screens.

## Notes
Investing in these shared components here makes FE-19…FE-22 near-identical thin wrappers — the main
efficiency lever for the week.
