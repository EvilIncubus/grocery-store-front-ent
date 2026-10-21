# FE-24: Order ops (STAFF)

**Epic:** FE-E4 — Manager / STAFF back-office
**Depends on:** FE-18, FE-16

## Goal
STAFF view all orders and move them through their lifecycle (advance status, cancel).

## Build
- `pages/staff/OrdersPage.tsx` at `/staff/orders`: paginated table of all orders (filter by status),
  drill into detail.
- Status-advance control (valid transitions only) and cancel action.

## Mock API
- `GET /orders?page=&size=&status=`, `GET /orders/{id}`, `PATCH /orders/{id}/status`,
  `POST /orders/{id}/cancel`.

## Data / state
- `useAllOrders(filters)`, `useUpdateOrderStatus()`, `useCancelOrder()`.

## Acceptance
- [ ] All orders listed, filterable by status, paginated.
- [ ] Status advances only along valid transitions; cancel works from allowed states.

## Notes
Backend **BK-16** (status transitions). Reuses the customer order-detail layout + status badge from
FE-16.
