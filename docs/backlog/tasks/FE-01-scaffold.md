# FE-01: Scaffold the project

**Epic:** FE-E0 — Foundation
**Depends on:** none

## Goal
Stand up the Vite + React + TS app with Mantine, React Router, TanStack Query, and axios wired so
every later task has a working shell to build in.

## Build
- `npm create vite@latest` (react-ts). Add Mantine (`@mantine/core`, `@mantine/hooks`,
  `@mantine/notifications`, `@mantine/form` or `react-hook-form`), `@tanstack/react-query`,
  `react-router-dom`, `axios`.
- `main.tsx`: wrap app in `MantineProvider`, `QueryClientProvider`, `BrowserRouter`,
  `Notifications`.
- `src/api/client.ts`: axios instance with `baseURL` from env (`VITE_API_BASE`, default `/api`) and
  a request interceptor that attaches the Bearer token from auth storage.
- `src/api/queryClient.ts`: a configured `QueryClient` (sane defaults: retry off for 4xx).
- Folder skeleton: `api/ mocks/ types/ auth/ components/ layouts/ pages/`.

## Mock API
- None yet (MSW arrives in FE-03).

## Data / state
- Env config for `VITE_API_BASE` and a `VITE_USE_MOCKS` flag (read in FE-03).

## Acceptance
- [ ] `npm run dev` serves a blank Mantine-themed page with no console errors.
- [ ] axios client and QueryClient are importable and configured.

## Notes
Keep the Bearer interceptor reading from a single `authStorage` module (created in FE-04) so there is
one source of truth for the token.
