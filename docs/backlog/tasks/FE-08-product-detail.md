# FE-08: Product detail

**Epic:** FE-E1 — Public storefront
**Depends on:** FE-06

## Goal
A detail view for a single product with full info and an add-to-cart entry point.

## Build
- `pages/public/ProductDetailPage.tsx` at `/product/:id` (or a modal from the card — pick the page).
- Show name, description, vendor, type, price, availability, status; quantity selector.
- Add-to-cart (gated by login in FE-09).

## Mock API
- `GET /product/{id}` → `Product`.

## Data / state
- `useProduct(id)` hook.

## Acceptance
- [ ] Navigating from a card opens the detail with correct data.
- [ ] Inactive products show as unavailable; add-to-cart disabled.

## Notes
Reuses `StatusBadge`. Backend returns the ideal `Product` shape (BK-11 scope).
