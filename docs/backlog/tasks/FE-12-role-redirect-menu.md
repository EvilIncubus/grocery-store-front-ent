# FE-12: Role-based redirect + menu rendering

**Epic:** FE-E2 — Auth
**Depends on:** FE-11, FE-05

## Goal
After login, send each role to the right home and show the right menu; a single helper drives both.

## Build
- `auth/roleHome.ts`: map role → landing route (CUSTOMER `/` or `/cart`, STAFF `/staff`, ADMIN
  `/admin`).
- Nav config per role, consumed by the layouts (FE-05): customer (Cart, Orders, Profile), staff
  (Categories, Types, Products, Vendors, Batches, Orders), admin (all staff + Users, Hard delete).
- Post-login redirect uses `roleHome`.

## Mock API
- None (uses current role).

## Data / state
- `useAuth().role` drives menu + redirect.

## Acceptance
- [ ] Each role lands on its home after login and sees only its menu items.
- [ ] Deep links still respect role guards (FE-04).

## Notes
Keep the nav config declarative so adding a screen later is one entry.
