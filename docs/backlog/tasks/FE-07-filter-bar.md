# FE-07: Filter bar

**Epic:** FE-E1 — Public storefront
**Depends on:** FE-06

## Goal
Let shoppers narrow the catalog by category, product type, vendor, and price range.

## Build
- `components/FilterBar.tsx`: category select (drives product-type options), product-type select,
  vendor select, min/max price inputs, clear button.
- Wire selections into the `useProducts` query params; reset to page 1 on change.
- Use `GET /category/with-product-types` for the category→type cascade and `GET /vendor` for vendors.

## Mock API
- `GET /category/with-product-types`, `GET /vendor`, `GET /product?categoryId=&productTypeId=&vendorId=&minPrice=&maxPrice=`.

## Data / state
- Filter state in the storefront page; passed to `useProducts`.

## Acceptance
- [ ] Each filter alone and combined narrows the grid.
- [ ] Product-type options depend on the chosen category.
- [ ] Inverted price range is prevented client-side (and backend returns 400).

## Notes
Backend **BK-11** must actually filter (today stubbed). Keep filter params identical to the contract
so the real swap needs no changes.
