# FE-14: Checkout

**Epic:** FE-E3 — Customer area
**Depends on:** FE-13, FE-17

## Goal
Turn the cart into an order: pick a delivery address, review, and place the order.

## Build
- `pages/customer/CheckoutPage.tsx` at `/checkout`.
- Address picker (existing addresses from FE-17; "add new" inline), order summary (items + total),
  "Place order" button → navigate to payment (FE-15) with the new order id.
- Handle `409` when the cart contains an inactive product (surface which item).

## Mock API
- `GET /addresses`, `POST /orders` body `{ addressId }` → `201 Order`.

## Data / state
- `useCreateOrder()` mutation; on success clear/refetch cart, route to `/pay/:orderId`.

## Acceptance
- [ ] Placing an order with a selected address creates it and routes to payment.
- [ ] Order total is server-computed and matches the summary.
- [ ] Inactive-product-in-cart is blocked with a clear message.

## Notes
Depends on backend **BK-13** (address) and **BK-15** (create order from cart). Both are mocked now.
