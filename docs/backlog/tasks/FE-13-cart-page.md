# FE-13: Cart page

**Epic:** FE-E3 — Customer area
**Depends on:** FE-09

## Goal
The customer's cart: see items, change quantities, remove items, see the server-computed total.

## Build
- `pages/customer/CartPage.tsx` at `/cart`.
- Item list (name, unit price, qty stepper, line total, remove), cart total, "Checkout" button.
- Empty-cart state linking back to the storefront.

## Mock API
- `GET /cart/me`, `PATCH /cart/items/{id}` (qty), `DELETE /cart/items/{id}`.

## Data / state
- `useCart()` query; mutations invalidate the cart query; optimistic qty update optional.

## Acceptance
- [ ] Items render with correct line totals and a server-computed cart total.
- [ ] Qty change and remove update the cart and total.
- [ ] Checkout is disabled on an empty cart.

## Notes
`total` comes from the server (never summed client-side as the source of truth). Cart endpoints exist
on the real backend today (BK-06), so this screen is swap-ready early.
