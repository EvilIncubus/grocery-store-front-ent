# FE-09: Storefront header + login-gated add-to-cart

**Epic:** FE-E1 — Public storefront
**Depends on:** FE-08, FE-04

## Goal
The public header (brand, cart icon, login/register) and the add-to-cart behavior that prompts login
when anonymous.

## Build
- Header in `PublicLayout`: brand, link to storefront, cart indicator (count), login/register buttons
  when anonymous; user menu when logged in.
- `useAddToCart()` mutation: if not authenticated → redirect to `/login` (remember intended product);
  if authenticated customer → `POST /cart/items`, then toast + update cart count.
- Block add-to-cart for INACTIVE products.

## Mock API
- `POST /cart/items` → `Cart`.

## Data / state
- Cart count from `GET /cart/me` (customer only); `useAuth()` for gating.

## Acceptance
- [ ] Anonymous add-to-cart redirects to login and resumes after.
- [ ] Authenticated customer adds to cart; count updates; toast shown.
- [ ] Inactive product cannot be added (409 handled gracefully).

## Notes
Only CUSTOMER sees the cart; staff/admin header differs (handled in their layouts).
