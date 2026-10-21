# FE-04: Auth context + protected / role-gated routes

**Epic:** FE-E0 — Foundation
**Depends on:** FE-03

## Goal
A single place that knows who's logged in and what they may see: token storage, current user, and
route guards by role.

## Build
- `src/auth/authStorage.ts`: get/set/clear the JWT in `localStorage` (used by the axios interceptor
  from FE-01).
- `src/auth/jwt.ts`: decode the JWT (`sub`=email, `role`=role) as a fallback when no user object is
  available.
- `src/auth/AuthContext.tsx`: `{ user, role, isAuthenticated, login(), logout() }`. On mount,
  restore the session via `GET /auth/me` (fallback: decode the stored token).
- `src/auth/ProtectedRoute.tsx` and `RoleRoute.tsx`: redirect anonymous users to `/login`; redirect
  wrong-role users to their home (or a 403 page).

## Mock API
- `POST /auth/login`, `GET /auth/me`.

## Data / state
- AuthContext at app root; token in `localStorage`; current user cached in context + Query.

## Acceptance
- [ ] Logging in stores the token and populates `user`/`role`.
- [ ] Reloading the page restores the session (via `/auth/me` or decoded token).
- [ ] A customer hitting `/admin/...` is redirected; logout clears everything.

## Notes
Depends on backend **BK-12** (login `{token,user}`) and **BK-21** (`/auth/me`) for the real swap;
mocks already return these shapes.
