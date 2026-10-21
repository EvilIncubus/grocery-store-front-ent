# FE-10: Login page

**Epic:** FE-E2 — Auth
**Depends on:** FE-04

## Goal
Email/password login that stores the session and routes the user to their area.

## Build
- `pages/auth/LoginPage.tsx` at `/login`: react-hook-form (email, password), validation, error alert
  on 401, loading state.
- On success: `login()` from AuthContext stores token + user, then redirect by role (FE-12) or to the
  remembered product (from FE-09).

## Mock API
- `POST /auth/login` body `{ email, password }` → `{ token, user }`.

## Data / state
- AuthContext `login()`.

## Acceptance
- [ ] Valid demo credentials log in and redirect correctly.
- [ ] Wrong credentials show a clear 401 message.
- [ ] Token persists across reload.

## Notes
Backend **BK-12**: switch login to JSON body returning `{token,user}` (today query params + raw
string). Mocks already use the target shape.
