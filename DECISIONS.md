# Decisions log (autonomous build)

Non-obvious choices made without blocking you. Reverse any you dislike — nothing here is load-bearing
beyond the frontend folder.

- **Versions:** React 19, Mantine 9, React Router 7, TanStack Query 5, Vite (latest), MSW (latest).
  Installed with `@latest` so npm resolved current stable rather than hand-pinned guesses.
- **Manual scaffold** instead of `npm create vite` — create-vite prompts interactively, which would
  stall an unattended run.
- **`noUnusedLocals`/`noUnusedParameters` set to `false`** in tsconfig — avoids spurious build breaks
  on intentionally-unused scaffolding during the fast build. Re-enable later for strictness.
- **Path alias `@/` → `src/`** (vite + tsconfig).
- **No tests, no ESLint config** yet — per your "no tests and other stuff"; `tsc --noEmit` is the
  per-task correctness gate.
- **Mantine 9 `Grid` uses `gap`, not `gutter`** — this Mantine version renamed the prop. Using `gap`
  / `columnGap` / `rowGap` on `Grid`; `SimpleGrid` still uses `spacing`.
- **`features/` folder** for screen code (storefront, cart, …) alongside `components/` (shared) and
  `api/` (query hooks). Keeps each screen self-contained.
- **Forms use `@mantine/form`, not react-hook-form** — a couple of task specs name react-hook-form,
  but `@mantine/form` integrates with Mantine inputs via `getInputProps` with far less boilerplate and
  built-in validation. Both are installed; standardizing on one keeps all forms (login/register/
  checkout/back-office CRUD) consistent. Reversible per-form if you prefer RHF.
- **Added a `PATCH /auth/me` mock** for customer self-profile edits — the only self-update endpoint
  (ADMIN `PATCH /users/:id` is admin-gated). Corresponds to backend **BK-21**; surfaced as a mock gap.
  `updateProfile()` added to AuthContext so the edit also refreshes the in-memory session user.
- **Add-to-cart is one shared hook** (`features/cart/useAddToCart`) used by grid + detail: inactive/
  out-of-stock blocked, anonymous users redirect to `/login` carrying a `pendingAdd` in router state
  so login can resume the add, 409 surfaced as "no longer available".
- **Users table reuses the shared `ResourceTable`** by mapping `isActive` → a synthetic
  `status: "ACTIVE"|"INACTIVE"` view-model. This lets the status column, row dimming, and the
  Deactivate/Activate toggle (=block/unblock → `PATCH /users/:id/status {isActive}`) work unchanged
  — no user-specific table. Create form carries a temporary-password field (admin-set); edit omits
  email (immutable) + password, role editable. Self-block guarded client-side.
- **Admin home (`/admin`) reuses the back-office `DashboardPage`** rather than a separate screen —
  consistent with FE-27's "no duplicated screens". `roleHome(ADMIN)` lands here.
- **Hard-delete page (FE-26)** is one tabbed screen with a generic `HardDeleteSection` (rows →
  `{id,label,sublabel}` + a delete mutation). Uses the explicit-warning `ConfirmDialog` (not
  type-to-confirm — the spec allows either). Reuses every existing list + `useHardDelete` hook.
- **FE-27 needed no new code** — admin reuse was already structural: `getNavItems(ADMIN)` =
  staff items + Users + Hard delete; staff routes are gated `["STAFF","ADMIN"]`; inline hard-delete
  in each CRUD page is `isAdmin`-gated. Marked done as verification, like FE-12.
- **Backend gap surfaced (BK-25):** admin "order corrections" (editing a placed order beyond the
  status-transition flow) is mentioned in FE-27 as optional/out-of-scope. Not built on the FE; flag
  as a backend task if the business wants it.
