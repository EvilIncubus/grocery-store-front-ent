# FE-02: Contract TypeScript types

**Epic:** FE-E0 — Foundation
**Depends on:** FE-01

## Goal
Encode the ideal contract as TypeScript types so mocks, API hooks, and components all share one
definition and the mock→real swap stays type-safe.

## Build
- `src/types/` mirroring [`../mock-contract.md`](../mock-contract.md):
  - `common.ts`: `PageResponse<T>`, `ErrorResponse`, `Status`, `Role`, `OrderStatus`,
    `PaymentState`, `PaymentMethod`.
  - `catalog.ts`: `Product`, `Category`, `ProductType`, `Vendor`, `CategoryTree`.
  - `cart.ts`: `Cart`, `CartItem`.
  - `order.ts`: `Order`, `OrderItem`, `Address`.
  - `auth.ts`: `User`, `AuthResponse` (`{ token; user }`), `Payment`.
  - Request payload types (`LoginRequest`, `RegisterRequest`, `CreateOrderRequest`, …).

## Mock API
- None (definitions only).

## Data / state
- Types only — no runtime code.

## Acceptance
- [ ] Types compile and exactly match `mock-contract.md` (no `password` on `User`).
- [ ] A barrel `types/index.ts` re-exports everything.

## Notes
These types are the contract. If a screen needs a field that isn't here, update `mock-contract.md`
first (and, if it's a backend gap, flag the backend-delta row).
