# FE-23: Batch management (create; Excel upload stub)

**Epic:** FE-E4 — Manager / STAFF back-office
**Depends on:** FE-21

## Goal
STAFF manage stock batches: list and create a batch (which is how stock arrives and a product becomes
active); stub the Excel upload entry point.

## Build
- `pages/staff/BatchesPage.tsx` at `/staff/batches`: list (product, quantity, purchase price,
  expiration, status), create-batch form.
- "Upload .xlsx" button → stubbed modal (file input + "coming soon" / mock accept) for backend BK-20.

## Mock API
- `GET /batch`, `POST /batch` body `{ productId, quantity, purchasePrice, expirationDate }`.

## Data / state
- `useBatches()` + create mutation.

## Acceptance
- [ ] List shows batches with expiry and status; create adds stock.
- [ ] Upload button opens the stub (no real parsing yet).

## Notes
Stock is managed via batches, never hand-edited on the product. Excel upload is backend **BK-20**
(Apache POI); the frontend only stubs the entry point for now.
