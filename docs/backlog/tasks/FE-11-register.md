# FE-11: Customer register page

**Epic:** FE-E2 — Auth
**Depends on:** FE-10

## Goal
Customer self-registration that logs the user straight in.

## Build
- `pages/auth/RegisterPage.tsx` at `/register`: firstName, lastName, email, password, phone; client
  validation (email format, required, password length).
- On success: auto-login via the returned `{token,user}` (or call login after register), redirect to
  storefront/customer home. Handle `409` duplicate email.

## Mock API
- `POST /auth/register` → `201 { token, user }`.

## Data / state
- AuthContext.

## Acceptance
- [ ] New customer registers, is logged in, and lands on their home.
- [ ] Duplicate email shows a 409 message; validation blocks bad input.

## Notes
Role is always CUSTOMER on self-register (staff/admin are created in FE-25). Backend register
returning `{token,user}` is part of the BK-12 contract alignment; otherwise call login after register.
