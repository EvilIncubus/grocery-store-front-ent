# FE-03: MSW worker + in-memory store + seed data

**Epic:** FE-E0 — Foundation
**Depends on:** FE-02

## Goal
Make the whole ideal contract answerable locally so screens feel real: a stateful in-memory store
seeded with believable data, served through MSW handlers.

## Build
- `src/mocks/db.ts`: an in-memory store (plain objects/arrays) for users, categories, product-types,
  vendors, products, batches, carts, cart-items, addresses, orders, payments. Mutations update it.
- `src/mocks/seed.ts`: realistic seed — a few categories (Dairy, Bakery, Produce…), product-types,
  vendors, ~20 products (mix of ACTIVE/INACTIVE), batches, and 3 demo users (customer/staff/admin).
- `src/mocks/handlers.ts`: handlers for **every** endpoint in `mock-contract.md`, reading/writing
  `db`, returning the exact shapes (incl. `PageResponse` paging, `ErrorResponse` on 4xx).
- `src/mocks/browser.ts` + `public/mockServiceWorker.js` (`msw init`).
- `main.tsx`: start the worker when `VITE_USE_MOCKS` is on, **before** rendering.
- A tiny dev toggle (module flag) to force payment SUCCESS/FAILED.

## Mock API
- Implements all of [`../mock-contract.md`](../mock-contract.md).

## Data / state
- Store is the mock's source of truth; survives within a session, resets on reload.

## Acceptance
- [ ] Hitting each endpoint via the app returns contract-shaped data.
- [ ] Mutations persist within the session (add to cart → cart reflects it).
- [ ] Seed includes inactive products and one of each role.

## Notes
Handlers can start thin and grow as screens need them, but keep shapes exact so the real swap is
clean. This is the file we lean on most — keep it organized by resource.
