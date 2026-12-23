# Groceries Story: web app

Online grocery store with a customer storefront and a staff back office, built with React 19 and TypeScript.

**[Open the live demo](https://grocery-store-9s6.pages.dev)** (free hosting, so the first visit can take up to a minute)

![Storefront](docs/screenshots/storefront.jpg)

| Shop by aisle | Staff: products | Staff: stock batches |
| --- | --- | --- |
| ![Aisles](docs/screenshots/aisles.jpg) | ![Products](docs/screenshots/back-office-products.jpg) | ![Batches](docs/screenshots/back-office-batches.jpg) |

## Highlights

- **Whole shopping flow:** catalog, basket, delivery slots, promo codes, simulated payment, order history, reviews.
- **Back office by role:** staff manage stock from delivery to shelf to write-off; admins also manage users.
- **Live updates:** the picking board follows new orders through server-sent events.
- **English and Russian, light and dark mode.**
- **CI/CD:** every pull request is type-checked, built and gets a preview URL; `main` deploys to Cloudflare Pages.

## How it fits together

```text
Web app (this repo) ──┐
                      ├── REST + SSE ──> Spring Boot API ──> PostgreSQL
Mobile app (Expo) ────┘
```

The API is Java 21 / Spring Boot 4 with JWT authentication, and lives in a separate repository, as does the mobile app.

## How it was built

I built this with Claude Code: I split the work into a [task backlog](docs/backlog/README.md) and an
[API contract](docs/backlog/mock-contract.md), and the agent implemented it task by task against a mock API before
the real backend was connected. [`DECISIONS.md`](DECISIONS.md) records the trade-offs and
[`PROGRESS.md`](PROGRESS.md) the build log.

## Stack

- **Vite** + **React 19** + **TypeScript**
- **Mantine 9** (UI components) + **@tabler/icons-react**
- **React Router 7** (routing)
- **TanStack Query 5** (server state / data fetching) + **axios**
- **MSW** (Mock Service Worker) for the in-browser demo API

## Prerequisites

- **Node.js ≥ 20** (built and tested on Node 24)
- **npm ≥ 10** (ships with recent Node)

## Setup & run

The quickest way to try it is `npm run dev:mock`: no backend needed. The mock API covers accounts, the catalog,
stock batches, the basket, orders, payments and users. Recipes, delivery slots, promo codes, favourites, reviews,
analytics, restock and the expiry report need the real backend.

`npm run dev` expects the Spring Boot backend on http://localhost:8080/api.

```bash
npm install
npm run dev        # real backend: Vite proxies /api -> http://localhost:8080
npm run dev:mock   # no backend: in-browser fake API (MSW) with its own seed data
```

Open http://localhost:5173/

## Demo logins

For local runs only: the backend demo seed and the mock API create the same users, all with the password `password123`.
On the live demo, sign up with your own email to try the customer side.

| Role | Email | Lands on |
| --- | --- | --- |
| Customer | `customer@demo.io` | Storefront (browse, cart, checkout, orders, profile) |
| Staff / Manager | `staff@demo.io` | Back-office dashboard (catalog, inventory, vendors, orders) |
| Admin | `admin@demo.io` | Back-office + user management + hard-delete tools |

## What you can do

- **Customer:** browse the storefront, open product details, add to cart, check out, run the
  (emulated) payment, and view order history + profile.
- **Staff/Manager:** manage categories, product types, products, vendors, and batches; view and
  progress orders.
- **Admin:** everything staff can do, plus user management and admin-only hard-delete.
- **Shop extras:** rescue deals on short-dated stock, delivery time slots, promo codes, favourites
  and "buy it again", recipes that fill the basket, ratings and reviews, printable receipts.
- **Back office extras:** batches from order to shelf to bin, restock suggestions, expiry and waste
  dashboard, a drag-and-drop picking board with live updates, the demo email outbox, CSV exports.
- **Everywhere:** English / Russian switch (`src/i18n`, English text is the key) and dark mode.

## Available scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server against the real backend |
| `npm run dev:mock` | Start the dev server with the in-browser mock API (core features) |
| `npm run build` | Type-check (`tsc --noEmit`) **and** produce a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Type-check only, no build |

## Configuration

`.env` (real backend, default) and `.env.mock` (used by `npm run dev:mock`):

```dotenv
VITE_API_BASE=/api                         # API root used by axios
VITE_PROXY_TARGET=http://localhost:8080    # where the dev server proxies /api
VITE_USE_MOCKS=false                       # true = MSW fake API, no backend
VITE_PAYMENT_SIMULATION=true               # show the "Dev: payment outcome" switch
```

Payments are mocked on the backend too. The "Dev: payment outcome" switch on the payment page sends
`simulateOutcome: SUCCESS|FAILED` so both paths can be tested. Set `VITE_PAYMENT_SIMULATION=false`
to hide it.

For a split deployment (static frontend + API on another host) build with the full API URL:
`VITE_API_BASE=https://your-api.example.com/api npm run build`, and add the frontend origin to the
backend's `CORS_ALLOWED_ORIGINS`. `public/_redirects` makes SPA routes work on Netlify/Cloudflare Pages.

Key UI elements carry `data-testid` attributes (login/register fields, product cards, add-to-cart,
cart total, checkout, pay button, order status) for Selenium/Playwright tests.

## Deployment and CI/CD

The test environment is a static build on **Cloudflare Pages** that talks to the backend on Render.
Full setup (accounts, secrets, first deploy) is described in `docs/DEPLOYMENT.md` of the backend repository.

- `.github/workflows/ci.yml`: every PR and push to `main` type-checks and builds. Pushes to `main`
  deploy to production; PRs from this repository get a preview at `https://pr-<n>.<project>.pages.dev`.
- The backend URL is baked in at build time from the `VITE_API_BASE` repository variable
  (e.g. `https://grocery-api.onrender.com/api`).
- `public/_redirects` (SPA routing), `public/_headers` (security headers, `noindex`) and
  `public/robots.txt` are used by Cloudflare Pages.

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

## Visitor log

`functions/_middleware.ts` runs on Cloudflare Pages before every page request and writes one JSON line per visit
(IP, country, city, network/ASN, path without query string, user-agent, a `likelyBot` guess). Static files are
excluded in `public/_routes.json`, so they don't count toward the Workers free limit.

Watch it live: Cloudflare dashboard > Workers & Pages > grocery-store > Deployments > open the production
deployment > Functions > Real-time logs > Begin log stream. Cloudflare does not keep these lines; IP addresses are
personal data, so don't store copies longer than needed.

Locally: `npm run build && npx wrangler@4 pages dev dist` and watch the terminal.

### Visit history (D1)

When the Pages project has a D1 binding named `VISITS` (Cloudflare > Workers & Pages > grocery-store > Settings >
Bindings > D1 database, database `grocery-visits`), every visit is also saved to the `visits` table. The table is
created on first use; rows older than 30 days are deleted on the next visit. Visitors are told about this on `/privacy`
and in a first-visit message; keep that text in step with the middleware. Without the binding the middleware only logs.

Read it in Cloudflare > Storage & databases > D1 > grocery-visits > Console, for example:

```sql
-- latest visits
SELECT at, ip, country, city, network, path, likely_bot, user_agent FROM visits ORDER BY at DESC LIMIT 50;
-- who visited most (people only)
SELECT ip, country, city, network, COUNT(*) AS pages, MIN(at) AS first, MAX(at) AS last
FROM visits WHERE likely_bot = 0 GROUP BY ip ORDER BY pages DESC LIMIT 30;
-- visits per day, people vs bots
SELECT substr(at, 1, 10) AS day, SUM(likely_bot = 0) AS people, SUM(likely_bot) AS bots
FROM visits GROUP BY day ORDER BY day DESC;
```

Locally: `npx wrangler@4 pages dev dist --d1 VISITS=visits-local`.
