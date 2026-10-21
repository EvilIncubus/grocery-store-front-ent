# FE-17: Profile + address CRUD

**Epic:** FE-E3 — Customer area
**Depends on:** FE-04

## Goal
A profile area where the customer views/updates their details and manages delivery addresses.

## Build
- `pages/customer/ProfilePage.tsx` at `/profile`: view/edit firstName, lastName, phone (email
  read-only); save via `PATCH /users/{id}` or `/user/me`.
- Address section: list, add, edit, delete addresses.

## Mock API
- `GET /auth/me` (or `/user/me`), update profile; `GET/POST/PATCH/DELETE /addresses`.

## Data / state
- `useMe()`, `useAddresses()`, address mutations.

## Acceptance
- [ ] Profile edits persist and reflect after reload.
- [ ] Addresses can be added/edited/deleted; used by checkout (FE-14).

## Notes
Backend **BK-21** (self-profile) + **BK-13** (address CRUD). Build this before FE-14 (checkout needs
addresses).
