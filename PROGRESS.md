# Build progress log

Autonomous overnight build of the frontend backlog (FE-01 … FE-27). Each task is marked done only
after `npm run build` (`tsc --noEmit && vite build`) passes.

| Task | Status | Notes |
| --- | --- | --- |
| FE-01 scaffold | ✅ done | Vite+React+TS+Mantine 9+Router 7+Query 5+axios; build green (949 modules) |
| FE-02 contract types | ✅ done | `src/types/*` match mock-contract.md |
| FE-03 MSW store+seed | ✅ done | Full handlers for every endpoint; **25/25 data-layer smoke checks pass** |
| FE-04 auth+routing | ✅ done | AuthContext/ProtectedRoute/RoleRoute, JWT mock decode, role-home |
| FE-05 shell+layouts+routes | ✅ done | PublicLayout, DashboardLayout, full route tree w/ placeholders |
| FE-06 product grid | ✅ done | StorefrontPage + ProductCard; stock/inactive states, pagination, add-to-cart |
| FE-07 catalog filters | ✅ done | FilterBar: category→type cascade, vendor, price range; inverted-price guarded |
| FE-08 product detail | ✅ done | ProductDetailPage `/product/:id`; qty selector, inactive/out-of-stock states |
| FE-09 header + add-to-cart | ✅ done | Shared `useAddToCart` hook: login-gate w/ `pendingAdd` resume, 409 handling |
| FE-10 login | ✅ done | LoginPage (@mantine/form), 401 alert, token persist, resumes `pendingAdd` |
| FE-11 register | ✅ done | RegisterPage, client validation, 409 duplicate-email, auto-login |
| FE-12 role redirect + menu | ✅ done | Already satisfied by roleHome + getNavItems + guards (no new code) |
| FE-13 cart | ✅ done | CartPage: qty stepper, remove, server total, empty state |
| FE-17 profile + addresses | ✅ done | ProfilePage (self-edit via new `PATCH /auth/me` mock) + address CRUD modal |
| FE-14 checkout | ✅ done | Address picker + inline add, summary, 409 handling, → /pay/:id |
| FE-15 payment | ✅ done | PaymentPage CARD/CASH, success→detail, fail→retry; dev outcome toggle |
| FE-16 order history + detail | ✅ done | OrdersPage (paginated) + OrderDetailPage; shared OrderStatusBadge, cancel |
| FE-18 back-office shell + shared | ✅ done | Dashboard w/ live counts + generic ResourceTable/ResourceFormModal/ConfirmDialog/StatusBadge |
| FE-19 categories | ✅ done | Thin wrapper on shared components (CRUD + status toggle + admin hard-delete) |
| FE-20 product types | ✅ done | + category select & column mapping |
| FE-21 products | ✅ done | Paginated; type/vendor selects; price; stock column |
| FE-22 vendors | ✅ done | Simplest wrapper (name only) |
| FE-23 batches | ✅ done | Create + status + delete; date field added to form modal; xlsx upload stub |
| FE-24 order ops (staff) | ✅ done | Filter by status, valid transitions, cancel, detail drawer |
| FE-25 users (admin) | ✅ done | UsersPage: list/create/edit/block/hard-delete; `isActive`→`status` view-model reuses shared table |
| FE-26 hard-delete menu | ✅ done | HardDeletePage: tabbed sections (cat/type/product/vendor/batch/user) + explicit-warning confirm |
| FE-27 admin elevated reuse | ✅ done | Verification only — nav(admin=staff+Users+Hard delete), staff routes allow ADMIN, inline hard-delete `isAdmin`-gated |

_Legend: 🟡 in progress · ✅ done (build green) · ⚠️ done with caveat (see DECISIONS.md)_

**🎉 All FE-01 … FE-27 complete — the full backlog is built and the build is green.** A final
`npm run dev` visual pass is yours (dev server left running at http://localhost:5173/).

**Runtime note:** per-task gate is `tsc --noEmit && vite build` + (for FE-03) a vite-node data-layer
smoke test. I can't see the rendered UI — a final `npm run dev` visual pass is yours to do; I'll flag
anything that specifically needs eyes.
