# Grocery Store — Frontend

A React + TypeScript storefront and back-office UI for the **groceries_story** online grocery shop.

It is **mock-first**: it ships with a built-in fake API ([MSW](https://mswjs.io/)) so you can run,
click through, and demo the entire app with **zero backend running**. When the real Spring Boot
backend is ready, you flip two env vars and it talks to the real API instead (see
[Connecting the real backend](#connecting-the-real-backend)).

## Stack

- **Vite** + **React 19** + **TypeScript**
- **Mantine 9** (UI components) + **@tabler/icons-react**
- **React Router 7** (routing)
- **TanStack Query 5** (server state / data fetching) + **axios**
- **MSW** (Mock Service Worker) — the in-browser fake API for mock mode

## Prerequisites

- **Node.js ≥ 20** (built and tested on Node 24)
- **npm ≥ 10** (ships with recent Node)

No database, no backend, and no other services are required to run in the default mock mode.

## Setup & run

```bash
# 1. install dependencies
npm install

# 2. start the dev server (mock API is on by default)
npm run dev
```

Then open the URL Vite prints — by default:

### 👉 http://localhost:5173/

That's it. The app boots with mock data seeded in the browser, so you can log in and use every
screen immediately.

## Demo logins

The mock API seeds three users. The password is the same for all three.

| Role | Email | Lands on |
| --- | --- | --- |
| Customer | `customer@demo.io` | Storefront (browse, cart, checkout, orders, profile) |
| Staff / Manager | `staff@demo.io` | Back-office dashboard (catalog, inventory, vendors, orders) |
| Admin | `admin@demo.io` | Back-office + user management + hard-delete tools |

**Password (all three):** `password123`

The login screen also shows these hints, so you don't have to memorize them.

## What you can do

- **Customer:** browse the storefront, open product details, add to cart, check out, run the
  (emulated) payment, and view order history + profile.
- **Staff/Manager:** manage categories, product types, products, vendors, and batches; view and
  progress orders.
- **Admin:** everything staff can do, plus user management and admin-only hard-delete.

## Available scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server (mock API on) |
| `npm run build` | Type-check (`tsc --noEmit`) **and** produce a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Type-check only, no build |

## Connecting the real backend

The app reads two environment variables (see [`.env`](.env)):

```dotenv
VITE_API_BASE=/api      # base URL the axios client calls
VITE_USE_MOCKS=true     # when "true", MSW intercepts requests with the fake API
```

To point the UI at the real Spring Boot backend:

1. Set `VITE_USE_MOCKS=false` — this stops the MSW worker, so requests hit the network.
2. Set `VITE_API_BASE` to the backend URL (e.g. `http://localhost:8080`).
3. Restart `npm run dev`.

The mock/real seam lives entirely in the TanStack Query hooks under `src/api/` and the axios client
in `src/api/client.ts`; the screens don't change. The target request/response shapes both sides
converge on are documented in [`docs/backlog/mock-contract.md`](docs/backlog/mock-contract.md).

## Project layout

```
src/
  api/        TanStack Query hooks + axios client (the backend seam)
  components/ shared UI (ResourceTable, FormModal, dialogs, layouts)
  features/   screens grouped by area (storefront, cart, checkout, auth, backoffice)
  mocks/      MSW handlers + seed data (the fake API)
docs/backlog/ frontend task backlog + mock-contract.md (API source of truth)
```

`PROGRESS.md` and `DECISIONS.md` log how the app was built and the non-obvious choices made along
the way.
