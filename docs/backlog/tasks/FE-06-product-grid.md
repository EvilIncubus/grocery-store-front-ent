# FE-06: Product grid

**Epic:** FE-E1 — Public storefront
**Depends on:** FE-05

## Goal
The public landing page: a responsive grid of product cards everyone can browse without logging in.

## Build
- `pages/public/StorefrontPage.tsx` at `/`.
- `components/ProductCard.tsx`: image, name, vendor, price, status badge, qty/availability,
  add-to-cart button (wired in FE-09).
- Paginated grid using `GET /product` (`PageResponse<Product>`), Mantine pagination control.
- `components/StatusBadge.tsx`: ACTIVE vs INACTIVE styling (inactive = grayed out).

## Mock API
- `GET /product?page=&size=` → `PageResponse<Product>`.

## Data / state
- `useProducts(filters, page)` TanStack Query hook in `api/catalog.ts`.

## Acceptance
- [ ] Grid renders seeded products with correct price/vendor/name.
- [ ] Inactive products appear grayed out and non-purchasable (add-to-cart disabled).
- [ ] Pagination works.

## Notes
Uses the ideal `Product` shape (top-level name/availableQuantity). Backend **BK-11** converges on it.
