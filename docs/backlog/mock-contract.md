# Mock / ideal API contract

The **single source of truth** for both MSW handlers and the real backend swap. Every request/response
shape here is the **target** contract. Where today's backend differs, the row is tagged with the
backend task that must converge on it (BK-xx). Build the frontend against *this*, not against current
backend quirks.

- Base URL: `/api` (configurable; MSW intercepts in dev, real backend in prod).
- Auth: `Authorization: Bearer <jwt>` on all non-public requests.
- Collections are paginated as `PageResponse<T>` (below). Errors use `ErrorResponse` (below).
- All success reads/writes use correct codes (200/201/204) — **no 202** on GETs *(BK-26)*.

## Shared shapes

```ts
type PageResponse<T> = { content: T[]; page: number; size: number; totalElements: number; totalPages: number; last: boolean };
type ErrorResponse  = { timestamp: string; status: number; error: string; message: string };
type Status       = "ACTIVE" | "INACTIVE";                       // ActiveStatus
type Role         = "CUSTOMER" | "STAFF" | "ADMIN";
type OrderStatus  = "NEW" | "PENDING_PAYMENT" | "CONFIRMED" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
type PaymentState = "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
type PaymentMethod= "CARD" | "CASH";
```

## Auth  *(BK-12, BK-30, BK-21)*

```
POST /auth/login       body { email, password }                 → 200 { token, user: User }
POST /auth/register    body { firstName,lastName,email,password,phone } → 201 { token, user: User }
GET  /auth/me          (Bearer)                                  → 200 { user: User }
```
- `User = { id, firstName, lastName, email, phone, role, isActive }` — **no password field** *(BK-30)*.
- Today's backend: login takes **query params** and returns a **raw JWT string** → `{token,user}` is
  the target *(BK-12)*. `GET /auth/me` restores the session on refresh *(BK-21; else decode the JWT:
  `sub`=email, `role`=role)*.

## Catalog — public reads  *(BK-11, BK-26)*

```
GET /product?q=&categoryId=&productTypeId=&vendorId=&minPrice=&maxPrice=&sort=&page=&size=  → 200 PageResponse<Product>
    # q: name/description contains (case-insensitive); sort: price-asc | price-desc | name | newest (default: id)
GET /stats/overview?month=yyyy-MM  → 200 StatsOverview (STAFF/ADMIN; see src/types/stats.ts). Not mocked.
GET /product/{id}                                                                  → 200 Product
GET /category?page=&size=                                                          → 200 PageResponse<Category>
GET /category/with-product-types                                                   → 200 CategoryTree[]
GET /product-type?categoryId=&page=&size=                                          → 200 PageResponse<ProductType>
GET /vendor?page=&size=                                                            → 200 PageResponse<Vendor>
```
```ts
type Product     = { id; name; description; price; status: Status; availableQuantity; productType: {id;name}; vendor: {id;name}; imageUrl? };
type Category    = { id; name; description; status: Status };
type ProductType = { id; name; description; categoryId; status: Status };
type Vendor      = { id; name; status: Status };
type CategoryTree= Category & { productTypes: { id; name; status: Status }[] };
```
- Reads return **both ACTIVE and INACTIVE** rows tagged with `status` — frontend grays out inactive;
  inactive is **not purchasable** (add-to-cart disabled). `availableQuantity` counts active batches.
- Filter actually filters (today it's stubbed) *(BK-11)*. Target top-level `name`/`description`/
  `availableQuantity` on `Product` (today split across nested DTOs).

## Catalog — writes (STAFF/ADMIN)

```
POST   /category                  body { name, description }                 → 201 Category   (STAFF/ADMIN)
PATCH  /category/{id}             body { name?, description? }               → 200 Category
PATCH  /category/{id}/status      body { status: Status }                    → 200 Category   (soft delete = INACTIVE)
DELETE /category/{id}                                                        → 204            (ADMIN hard delete)
```
Same four-verb shape for `/product-type`, `/product`, `/vendor`, `/batch`. Product also:
```
PATCH  /product/{id}/price        body { price }                            → 200 Product    (STAFF/ADMIN) (BK-19)
```

## Cart (CUSTOMER)

```
GET    /cart/me                                       → 200 Cart
POST   /cart/items    body { productId, quantity }    → 201 Cart
PATCH  /cart/items/{itemId}  body { quantity }        → 200 Cart
DELETE /cart/items/{itemId}                           → 204
```
```ts
type CartItem = { id; productId; productName; unitPrice; quantity; lineTotal; status: Status; imageUrl? };
type Cart     = { id; items: CartItem[]; total };
```
- Adding an **INACTIVE** product → `409`. `total` is server-computed.

## Address (CUSTOMER)  *(BK-13)*

```
GET    /addresses                        → 200 Address[]
POST   /addresses    body { ... }        → 201 Address
PATCH  /addresses/{id}                   → 200 Address
DELETE /addresses/{id}                   → 204
```
```ts
type Address = { id; city; street; houseNumber; apartment?; postalCode };
```

## Orders  *(BK-15, BK-16, BK-26)*

```
POST  /orders               body { addressId }     → 201 Order   (CUSTOMER — built from the cart)
GET   /orders/me?page=&size=                        → 200 PageResponse<Order>   (own orders)
GET   /orders?page=&size=&status=                   → 200 PageResponse<Order>   (STAFF/ADMIN — all)
GET   /orders/{id}                                  → 200 Order
PATCH /orders/{id}/status    body { status }        → 200 Order   (STAFF/ADMIN)
POST  /orders/{id}/cancel                           → 200 Order
```
```ts
type OrderItem = { productId; productName; unitPrice; quantity; lineTotal; imageUrl? };
type Order     = { id; userId; addressId; status: OrderStatus; totalPrice; items: OrderItem[]; createdAt; updatedAt };
```
- `totalPrice` is **server-computed** from a price snapshot at purchase (never client-supplied).
- Placing an order with an inactive product in the cart → `409`.

## Payment  *(BK-17, BK-24)*

```
POST  /payments               body { orderId, method }   → 200 Payment   (CUSTOMER)
POST  /payments/{id}/refund                               → 200 Payment   (STAFF/ADMIN)
```
```ts
type Payment = { id; orderId; status: PaymentState; method: PaymentMethod };
```
- Emulated — outcome **configurable** (success/fail). Success → order `CONFIRMED` + stock deducted.
  In MSW, expose a dev toggle to force SUCCESS/FAILED so both paths are demoable.

## Users (ADMIN)  *(BK-22, BK-30)*

```
GET    /users?page=&size=                 → 200 PageResponse<User>
POST   /users   body { ...User, password, role }  → 201 User   (honors submitted role)
PATCH  /users/{id}                        → 200 User
PATCH  /users/{id}/status  body { isActive }       → 200 User   (block/unblock = soft delete)
DELETE /users/{id}                        → 204                  (hard delete)
```
- `User` responses **never include `password`** *(BK-30)*.

## Divergences from today's backend (summary)

| Area | Today | Target (this contract) | Backend task |
| --- | --- | --- | --- |
| Login | query params, raw JWT string | JSON body, `{token,user}` | BK-12 |
| User DTO | leaks `password` hash | no password | BK-30 |
| CORS | none | allow frontend origin | BK-31 |
| Session restore | none | `GET /auth/me` | BK-21 |
| Product filter | stubbed (returns all) | real filtering | BK-11 |
| Order endpoints | service only, no controller | full order API | BK-15/17 |
| Payment | entity+repo only | payment endpoint | BK-17 |
| Address | DTO/repo only, no controller | address CRUD | BK-13 |
| Status codes | GETs return 202 | 200/201/204 | BK-26 |
