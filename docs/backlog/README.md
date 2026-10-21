# Frontend backlog — groceries_story (React + TS)

React + TypeScript storefront + back-office for the `groceries_story` backend. Built **mock-first**
(MSW), then swapped to the real API. We (lead + Claude) build this **together**, in parallel with the
backend developer. **No tests, no CI** — this is a fast UI build (~1 week).

> This folder is a **separate GitHub project**. It lives inside the backend repo during development
> but is git-ignored there; it has its own git history.

## Stack

- **Vite + React + TypeScript**
- **Mantine** — UI components (tables, forms, modals, notifications)
- **React Router** — routing + role-gated routes
- **TanStack Query** — server state / caching (the mock→real seam lives here)
- **axios** — HTTP client + Bearer interceptor
- **MSW (Mock Service Worker)** — mock API during development
- **react-hook-form** — forms

## How we work

- **One task = one page or feature slice** (chunky — a single sitting). No PR-per-endpoint ceremony.
- Build in epic order: **FE-E0 → FE-E1 → FE-E2 → FE-E3 → FE-E4 → FE-E5**. E0 unblocks everything.
- Every screen calls the **real axios client** via TanStack Query hooks; **MSW** answers in dev.
- We target the **ideal contract** in [`mock-contract.md`](mock-contract.md). Where today's backend
  differs, that gap is already captured as a **backend task** (see the deltas table below) — the
  frontend is not bent to match backend quirks.

## Mock → real swap

The swap is two changes, no component edits:
1. Stop starting the MSW worker in `main.tsx`.
2. Point `axios.baseURL` at the backend.

Keep all request/response shapes equal to [`mock-contract.md`](mock-contract.md) so the swap is clean.

## Epics & tasks

### FE-E0 — Foundation
| ID | Task |
| --- | --- |
| [FE-01](tasks/FE-01-scaffold.md) | Scaffold: Vite + React + TS + Mantine + Router + Query + axios |
| [FE-02](tasks/FE-02-contract-types.md) | Contract TypeScript types (`types/`) |
| [FE-03](tasks/FE-03-msw-store-seed.md) | MSW worker + in-memory store + seed data |
| [FE-04](tasks/FE-04-auth-context-routing.md) | Auth context, JWT decode, protected + role-gated routes |
| [FE-05](tasks/FE-05-app-shell-layouts.md) | App shell + per-role layouts & navigation |

### FE-E1 — Public storefront
| ID | Task |
| --- | --- |
| [FE-06](tasks/FE-06-product-grid.md) | Product grid (from `GET /product`) |
| [FE-07](tasks/FE-07-filter-bar.md) | Filter bar (category / type / vendor / price) |
| [FE-08](tasks/FE-08-product-detail.md) | Product detail view |
| [FE-09](tasks/FE-09-storefront-header.md) | Storefront header + login-gated add-to-cart |

### FE-E2 — Auth
| ID | Task |
| --- | --- |
| [FE-10](tasks/FE-10-login.md) | Login page |
| [FE-11](tasks/FE-11-register.md) | Customer register page |
| [FE-12](tasks/FE-12-role-redirect-menu.md) | Role-based redirect + menu rendering |

### FE-E3 — Customer area
| ID | Task |
| --- | --- |
| [FE-13](tasks/FE-13-cart-page.md) | Cart page (view / update qty / remove) |
| [FE-14](tasks/FE-14-checkout.md) | Checkout (address select + place order) |
| [FE-15](tasks/FE-15-payment.md) | Payment (emulated success/fail) |
| [FE-16](tasks/FE-16-order-history.md) | Order history + order detail |
| [FE-17](tasks/FE-17-profile-addresses.md) | Profile + address CRUD |

### FE-E4 — Manager / STAFF back-office
| ID | Task |
| --- | --- |
| [FE-18](tasks/FE-18-backoffice-shell.md) | Back-office shell + dashboard |
| [FE-19](tasks/FE-19-category-mgmt.md) | Category management (list / create / toggle status) |
| [FE-20](tasks/FE-20-product-type-mgmt.md) | Product-type management |
| [FE-21](tasks/FE-21-product-mgmt.md) | Product management + set price + toggle status |
| [FE-22](tasks/FE-22-vendor-mgmt.md) | Vendor management |
| [FE-23](tasks/FE-23-batch-mgmt.md) | Batch management (create; Excel upload stub) |
| [FE-24](tasks/FE-24-order-ops.md) | Order ops (view all, advance status, cancel) |

### FE-E5 — Admin
| ID | Task |
| --- | --- |
| [FE-25](tasks/FE-25-user-mgmt.md) | User management (list / create any role / block / soft-delete) |
| [FE-26](tasks/FE-26-hard-delete-menu.md) | Hard-delete menu (catalog / inventory / users) |
| [FE-27](tasks/FE-27-admin-elevated-actions.md) | Admin reuse of back-office with elevated actions |

## Backend deltas this frontend depends on

Building the ideal contract surfaces backend work. These go in the **backend** backlog
(`docs/backlog/` in the parent repo).

| Backend task | Why the frontend needs it |
| --- | --- |
| BK-11 | Real product filter (storefront filter bar) |
| BK-13 | Address CRUD (checkout + profile) |
| BK-15 | Create order from cart (checkout) |
| BK-16 | Order queries + cancel + status transitions (history, order ops) |
| BK-17 | Payment endpoint, configurable success/fail (payment step) |
| BK-26 | Correct HTTP status codes (reads returning 202) |
| BK-21 | `GET /user/me` — session restore on refresh |
| **BK-12** | **JSON login (body creds) returning `{ token, user }`** — new |
| **BK-30** | **Remove `password` from `UserDTOResponse`** (security) — new |
| **BK-31** | **Enable CORS for the frontend origin** — new |

See [`mock-contract.md`](mock-contract.md) for the exact shapes each task must converge on.
