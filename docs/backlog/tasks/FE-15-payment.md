# FE-15: Payment (emulated)

**Epic:** FE-E3 — Customer area
**Depends on:** FE-14

## Goal
Emulated payment for a placed order, with both success and failure paths demoable.

## Build
- `pages/customer/PaymentPage.tsx` at `/pay/:orderId`.
- Method selector (CARD/CASH), "Pay" button; show result (success → order CONFIRMED, link to order
  detail; failure → retry).
- Use the MSW dev toggle to force SUCCESS/FAILED so both paths can be shown.

## Mock API
- `POST /payments` body `{ orderId, method }` → `Payment` (SUCCESS | FAILED).

## Data / state
- `usePay()` mutation; on success invalidate order + cart queries.

## Acceptance
- [ ] Successful payment marks the order CONFIRMED and routes to its detail.
- [ ] Failed payment shows an error and allows retry.

## Notes
Backend **BK-17**: payment endpoint with configurable success/fail; success → CONFIRMED + stock
deducted (BK-18). Emulated — no real gateway.
