# FE-16: Order history + detail

**Epic:** FE-E3 — Customer area
**Depends on:** FE-15

## Goal
Let customers see their past orders and drill into one.

## Build
- `pages/customer/OrdersPage.tsx` at `/orders`: paginated list (id, date, status badge, total).
- `pages/customer/OrderDetailPage.tsx` at `/orders/:id`: items, address, status timeline, total;
  "Cancel" button when the status allows it.

## Mock API
- `GET /orders/me?page=&size=`, `GET /orders/{id}`, `POST /orders/{id}/cancel`.

## Data / state
- `useMyOrders(page)`, `useOrder(id)`, `useCancelOrder()`.

## Acceptance
- [ ] History lists the customer's own orders, paginated, newest first.
- [ ] Detail shows items/total/address/status; cancel works only in a cancelable state.

## Notes
Backend **BK-16** (order queries + cancel + transitions). Status badge reused across customer + staff.
