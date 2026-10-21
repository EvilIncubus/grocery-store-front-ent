# FE-21: Product management + set price + toggle status

**Epic:** FE-E4 — Manager / STAFF back-office
**Depends on:** FE-20

## Goal
STAFF manage products: list, create (type + vendor + price), edit, set sale price, soft-delete.

## Build
- `pages/staff/ProductsPage.tsx` at `/staff/products` using the shared table/modal.
- Create/edit form: product type, vendor, price (> 0), description, name.
- Inline "set price" action (`PATCH /product/{id}/price`); status toggle.

## Mock API
- `GET /product` (admin view incl. inactive), `POST /product`, `PATCH /product/{id}`,
  `PATCH /product/{id}/price`, `PATCH /product/{id}/status`.

## Data / state
- `useAdminProducts()` + mutations.

## Acceptance
- [ ] List shows active + inactive with type/vendor/price.
- [ ] Create/edit, set-price (rejects ≤ 0), and status toggle work.

## Notes
Backend **BK-19** (manager sale price, price > 0). Stock/quantity is managed via batches (FE-23), not
edited here.
