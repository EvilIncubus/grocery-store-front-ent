import { http, HttpResponse } from "msw";
import {
  db,
  genId,
  paginate,
  toUserDTO,
  toProductDTO,
  toCategoryDTO,
  toProductTypeDTO,
  toVendorDTO,
  toBatchDTO,
  toCategoryTree,
  toCartDTO,
  toOrderDTO,
  toAddressDTO,
  toPaymentDTO,
  getOrCreateCart,
  type UserRow,
} from "./db";
import { encodeToken } from "./token";
import { decodeJwt } from "@/auth/jwt";
import type { Role } from "@/types";

const API = "/api";

// --- helpers ---
function err(status: number, message: string) {
  return HttpResponse.json(
    {
      timestamp: new Date().toISOString(),
      status,
      error: statusText(status),
      message,
    },
    { status },
  );
}
function statusText(status: number): string {
  const map: Record<number, string> = {
    400: "Bad Request",
    401: "Unauthorized",
    403: "Forbidden",
    404: "Not Found",
    409: "Conflict",
  };
  return map[status] ?? "Error";
}

function currentUser(request: Request): UserRow | null {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const claims = decodeJwt(authHeader.slice(7));
  if (!claims) return null;
  return db.users.find((u) => u.email === claims.sub) ?? null;
}

function requireRole(request: Request, roles: Role[]): UserRow | HttpResponse<any> {
  const user = currentUser(request);
  if (!user) return err(401, "Authentication required");
  if (!roles.includes(user.role)) return err(403, "Insufficient role");
  return user;
}

function pageParams(url: URL): { page: number; size: number } {
  const page = Math.max(0, Number(url.searchParams.get("page") ?? "0") || 0);
  const size = Math.min(100, Math.max(1, Number(url.searchParams.get("size") ?? "20") || 20));
  return { page, size };
}

function numParam(url: URL, key: string): number | undefined {
  const v = url.searchParams.get(key);
  if (v === null || v === "") return undefined;
  const n = Number(v);
  return Number.isNaN(n) ? undefined : n;
}

// --- auth ---
const authHandlers = [
  http.post(`${API}/auth/login`, async ({ request }) => {
    const { email, password } = (await request.json()) as {
      email: string;
      password: string;
    };
    const user = db.users.find((u) => u.email === email && u.password === password);
    if (!user) return err(401, "Invalid email or password");
    if (!user.isActive) return err(401, "Account is inactive");
    return HttpResponse.json({ token: encodeToken(user.email, user.role), user: toUserDTO(user) });
  }),

  http.post(`${API}/auth/register`, async ({ request }) => {
    const body = (await request.json()) as {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
      phone: string;
    };
    if (db.users.some((u) => u.email === body.email)) {
      return err(409, "Email already registered");
    }
    const user: UserRow = {
      id: genId(),
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      phone: body.phone,
      role: "CUSTOMER",
      isActive: true,
      password: body.password,
    };
    db.users.push(user);
    getOrCreateCart(user.id);
    return HttpResponse.json(
      { token: encodeToken(user.email, user.role), user: toUserDTO(user) },
      { status: 201 },
    );
  }),

  http.get(`${API}/auth/me`, ({ request }) => {
    const user = currentUser(request);
    if (!user) return err(401, "Authentication required");
    return HttpResponse.json({ user: toUserDTO(user) });
  }),

  // Self-profile update (backend BK-27). Email + role are not editable here.
  http.patch(`${API}/auth/me`, async ({ request }) => {
    const user = currentUser(request);
    if (!user) return err(401, "Authentication required");
    const b = (await request.json()) as Partial<{
      firstName: string;
      lastName: string;
      phone: string;
    }>;
    if (b.firstName !== undefined) user.firstName = b.firstName;
    if (b.lastName !== undefined) user.lastName = b.lastName;
    if (b.phone !== undefined) user.phone = b.phone;
    return HttpResponse.json({ user: toUserDTO(user) });
  }),
];

// --- catalog reads (public) ---
const catalogReadHandlers = [
  http.get(`${API}/product`, ({ request }) => {
    const url = new URL(request.url);
    const categoryId = numParam(url, "categoryId");
    const productTypeId = numParam(url, "productTypeId");
    const vendorId = numParam(url, "vendorId");
    const minPrice = numParam(url, "minPrice");
    const maxPrice = numParam(url, "maxPrice");
    const q = url.searchParams.get("q")?.trim().toLowerCase();
    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
      return err(400, "minPrice must not exceed maxPrice");
    }
    const typeIdsForCategory =
      categoryId !== undefined
        ? db.productTypes.filter((t) => t.categoryId === categoryId).map((t) => t.id)
        : null;

    const filtered = db.products.filter((p) => {
      if (productTypeId !== undefined && p.productTypeId !== productTypeId) return false;
      if (typeIdsForCategory && !typeIdsForCategory.includes(p.productTypeId)) return false;
      if (vendorId !== undefined && p.vendorId !== vendorId) return false;
      if (minPrice !== undefined && p.price < minPrice) return false;
      if (maxPrice !== undefined && p.price > maxPrice) return false;
      if (q && !`${p.name} ${p.description ?? ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const sort = url.searchParams.get("sort");
    const sorters: Record<string, (a: (typeof filtered)[number], b: (typeof filtered)[number]) => number> = {
      "price-asc": (a, b) => a.price - b.price || a.id - b.id,
      "price-desc": (a, b) => b.price - a.price || a.id - b.id,
      name: (a, b) => a.name.localeCompare(b.name),
      newest: (a, b) => b.id - a.id,
    };
    if (sort && sorters[sort]) filtered.sort(sorters[sort]);
    const { page, size } = pageParams(url);
    return HttpResponse.json(paginate(filtered.map(toProductDTO), page, size));
  }),

  http.get(`${API}/product/:id`, ({ params }) => {
    const product = db.products.find((p) => p.id === Number(params.id));
    if (!product) return err(404, "Product not found");
    return HttpResponse.json(toProductDTO(product));
  }),

  http.get(`${API}/category`, ({ request }) => {
    const { page, size } = pageParams(new URL(request.url));
    return HttpResponse.json(paginate(db.categories.map(toCategoryDTO), page, size));
  }),

  http.get(`${API}/category/with-product-types`, () => {
    return HttpResponse.json(toCategoryTree());
  }),

  http.get(`${API}/product-type`, ({ request }) => {
    const url = new URL(request.url);
    const categoryId = numParam(url, "categoryId");
    const list = db.productTypes.filter(
      (t) => categoryId === undefined || t.categoryId === categoryId,
    );
    const { page, size } = pageParams(url);
    return HttpResponse.json(paginate(list.map(toProductTypeDTO), page, size));
  }),

  http.get(`${API}/vendor`, ({ request }) => {
    const { page, size } = pageParams(new URL(request.url));
    return HttpResponse.json(paginate(db.vendors.map(toVendorDTO), page, size));
  }),

  http.get(`${API}/batch`, ({ request }) => {
    const guard = requireRole(request, ["STAFF", "ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const { page, size } = pageParams(new URL(request.url));
    return HttpResponse.json(paginate(db.batches.map(toBatchDTO), page, size));
  }),
];

// --- catalog writes (STAFF/ADMIN; hard delete ADMIN) ---
const catalogWriteHandlers = [
  // Category
  http.post(`${API}/category`, async ({ request }) => {
    const guard = requireRole(request, ["STAFF", "ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const b = (await request.json()) as { name: string; description: string };
    const row = { id: genId(), name: b.name, description: b.description, status: "ACTIVE" as const };
    db.categories.push(row);
    return HttpResponse.json(toCategoryDTO(row), { status: 201 });
  }),
  http.patch(`${API}/category/:id`, async ({ request, params }) => {
    const guard = requireRole(request, ["STAFF", "ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const row = db.categories.find((c) => c.id === Number(params.id));
    if (!row) return err(404, "Category not found");
    const b = (await request.json()) as { name?: string; description?: string };
    if (b.name !== undefined) row.name = b.name;
    if (b.description !== undefined) row.description = b.description;
    return HttpResponse.json(toCategoryDTO(row));
  }),
  http.patch(`${API}/category/:id/status`, async ({ request, params }) => {
    const guard = requireRole(request, ["STAFF", "ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const row = db.categories.find((c) => c.id === Number(params.id));
    if (!row) return err(404, "Category not found");
    const b = (await request.json()) as { status: "ACTIVE" | "INACTIVE" };
    row.status = b.status;
    return HttpResponse.json(toCategoryDTO(row));
  }),
  http.delete(`${API}/category/:id`, ({ request, params }) => {
    const guard = requireRole(request, ["ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const i = db.categories.findIndex((c) => c.id === Number(params.id));
    if (i === -1) return err(404, "Category not found");
    db.categories.splice(i, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  // Product type
  http.post(`${API}/product-type`, async ({ request }) => {
    const guard = requireRole(request, ["STAFF", "ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const b = (await request.json()) as {
      name: string;
      description: string;
      categoryId: number;
    };
    const row = {
      id: genId(),
      name: b.name,
      description: b.description,
      categoryId: b.categoryId,
      status: "ACTIVE" as const,
    };
    db.productTypes.push(row);
    return HttpResponse.json(toProductTypeDTO(row), { status: 201 });
  }),
  http.patch(`${API}/product-type/:id`, async ({ request, params }) => {
    const guard = requireRole(request, ["STAFF", "ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const row = db.productTypes.find((t) => t.id === Number(params.id));
    if (!row) return err(404, "Product type not found");
    const b = (await request.json()) as {
      name?: string;
      description?: string;
      categoryId?: number;
    };
    if (b.name !== undefined) row.name = b.name;
    if (b.description !== undefined) row.description = b.description;
    if (b.categoryId !== undefined) row.categoryId = b.categoryId;
    return HttpResponse.json(toProductTypeDTO(row));
  }),
  http.patch(`${API}/product-type/:id/status`, async ({ request, params }) => {
    const guard = requireRole(request, ["STAFF", "ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const row = db.productTypes.find((t) => t.id === Number(params.id));
    if (!row) return err(404, "Product type not found");
    const b = (await request.json()) as { status: "ACTIVE" | "INACTIVE" };
    row.status = b.status;
    return HttpResponse.json(toProductTypeDTO(row));
  }),
  http.delete(`${API}/product-type/:id`, ({ request, params }) => {
    const guard = requireRole(request, ["ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const i = db.productTypes.findIndex((t) => t.id === Number(params.id));
    if (i === -1) return err(404, "Product type not found");
    db.productTypes.splice(i, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  // Product
  http.post(`${API}/product`, async ({ request }) => {
    const guard = requireRole(request, ["STAFF", "ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const b = (await request.json()) as {
      name: string;
      description: string;
      price: number;
      productTypeId: number;
      vendorId: number;
    };
    if (b.price <= 0) return err(400, "Price must be greater than 0");
    const row = {
      id: genId(),
      name: b.name,
      description: b.description,
      price: b.price,
      status: "ACTIVE" as const,
      productTypeId: b.productTypeId,
      vendorId: b.vendorId,
    };
    db.products.push(row);
    return HttpResponse.json(toProductDTO(row), { status: 201 });
  }),
  http.patch(`${API}/product/:id/price`, async ({ request, params }) => {
    const guard = requireRole(request, ["STAFF", "ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const row = db.products.find((p) => p.id === Number(params.id));
    if (!row) return err(404, "Product not found");
    const b = (await request.json()) as { price: number };
    if (b.price <= 0) return err(400, "Price must be greater than 0");
    row.price = b.price;
    return HttpResponse.json(toProductDTO(row));
  }),
  http.patch(`${API}/product/:id/status`, async ({ request, params }) => {
    const guard = requireRole(request, ["STAFF", "ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const row = db.products.find((p) => p.id === Number(params.id));
    if (!row) return err(404, "Product not found");
    const b = (await request.json()) as { status: "ACTIVE" | "INACTIVE" };
    row.status = b.status;
    return HttpResponse.json(toProductDTO(row));
  }),
  http.patch(`${API}/product/:id`, async ({ request, params }) => {
    const guard = requireRole(request, ["STAFF", "ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const row = db.products.find((p) => p.id === Number(params.id));
    if (!row) return err(404, "Product not found");
    const b = (await request.json()) as {
      name?: string;
      description?: string;
      price?: number;
      productTypeId?: number;
      vendorId?: number;
    };
    if (b.price !== undefined && b.price <= 0) return err(400, "Price must be greater than 0");
    if (b.name !== undefined) row.name = b.name;
    if (b.description !== undefined) row.description = b.description;
    if (b.price !== undefined) row.price = b.price;
    if (b.productTypeId !== undefined) row.productTypeId = b.productTypeId;
    if (b.vendorId !== undefined) row.vendorId = b.vendorId;
    return HttpResponse.json(toProductDTO(row));
  }),
  http.delete(`${API}/product/:id`, ({ request, params }) => {
    const guard = requireRole(request, ["ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const i = db.products.findIndex((p) => p.id === Number(params.id));
    if (i === -1) return err(404, "Product not found");
    db.products.splice(i, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  // Vendor
  http.post(`${API}/vendor`, async ({ request }) => {
    const guard = requireRole(request, ["STAFF", "ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const b = (await request.json()) as { name: string };
    const row = { id: genId(), name: b.name, status: "ACTIVE" as const };
    db.vendors.push(row);
    return HttpResponse.json(toVendorDTO(row), { status: 201 });
  }),
  http.patch(`${API}/vendor/:id`, async ({ request, params }) => {
    const guard = requireRole(request, ["STAFF", "ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const row = db.vendors.find((v) => v.id === Number(params.id));
    if (!row) return err(404, "Vendor not found");
    const b = (await request.json()) as { name?: string };
    if (b.name !== undefined) row.name = b.name;
    return HttpResponse.json(toVendorDTO(row));
  }),
  http.patch(`${API}/vendor/:id/status`, async ({ request, params }) => {
    const guard = requireRole(request, ["STAFF", "ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const row = db.vendors.find((v) => v.id === Number(params.id));
    if (!row) return err(404, "Vendor not found");
    const b = (await request.json()) as { status: "ACTIVE" | "INACTIVE" };
    row.status = b.status;
    return HttpResponse.json(toVendorDTO(row));
  }),
  http.delete(`${API}/vendor/:id`, ({ request, params }) => {
    const guard = requireRole(request, ["ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const i = db.vendors.findIndex((v) => v.id === Number(params.id));
    if (i === -1) return err(404, "Vendor not found");
    db.vendors.splice(i, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  // Batch
  http.post(`${API}/batch`, async ({ request }) => {
    const guard = requireRole(request, ["STAFF", "ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const b = (await request.json()) as {
      productId: number;
      quantity: number;
      purchasePrice: number;
      expirationDate: string;
    };
    const row = {
      id: genId(),
      productId: b.productId,
      quantity: b.quantity,
      purchasePrice: b.purchasePrice,
      expirationDate: b.expirationDate,
      status: "ACTIVE" as const,
      createdAt: new Date().toISOString(),
    };
    db.batches.push(row);
    // stock arriving reactivates the product
    const product = db.products.find((p) => p.id === b.productId);
    if (product && b.quantity > 0) product.status = "ACTIVE";
    return HttpResponse.json(toBatchDTO(row), { status: 201 });
  }),
  http.patch(`${API}/batch/:id/status`, async ({ request, params }) => {
    const guard = requireRole(request, ["STAFF", "ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const row = db.batches.find((x) => x.id === Number(params.id));
    if (!row) return err(404, "Batch not found");
    const b = (await request.json()) as { status: "ACTIVE" | "INACTIVE" };
    row.status = b.status;
    return HttpResponse.json(toBatchDTO(row));
  }),
  http.delete(`${API}/batch/:id`, ({ request, params }) => {
    const guard = requireRole(request, ["ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const i = db.batches.findIndex((x) => x.id === Number(params.id));
    if (i === -1) return err(404, "Batch not found");
    db.batches.splice(i, 1);
    return new HttpResponse(null, { status: 204 });
  }),
];

// --- cart (CUSTOMER) ---
const cartHandlers = [
  http.get(`${API}/cart/me`, ({ request }) => {
    const guard = requireRole(request, ["CUSTOMER"]);
    if (guard instanceof HttpResponse) return guard;
    return HttpResponse.json(toCartDTO(getOrCreateCart(guard.id)));
  }),
  http.post(`${API}/cart/items`, async ({ request }) => {
    const guard = requireRole(request, ["CUSTOMER"]);
    if (guard instanceof HttpResponse) return guard;
    const b = (await request.json()) as { productId: number; quantity: number };
    const product = db.products.find((p) => p.id === b.productId);
    if (!product) return err(404, "Product not found");
    if (product.status === "INACTIVE") return err(409, "Product is not available");
    const cart = getOrCreateCart(guard.id);
    const existing = db.cartItems.find(
      (ci) => ci.cartId === cart.id && ci.productId === b.productId,
    );
    if (existing) {
      existing.quantity += b.quantity;
    } else {
      db.cartItems.push({
        id: genId(),
        cartId: cart.id,
        productId: b.productId,
        quantity: b.quantity,
      });
    }
    return HttpResponse.json(toCartDTO(cart), { status: 201 });
  }),
  http.patch(`${API}/cart/items/:id`, async ({ request, params }) => {
    const guard = requireRole(request, ["CUSTOMER"]);
    if (guard instanceof HttpResponse) return guard;
    const cart = getOrCreateCart(guard.id);
    const item = db.cartItems.find(
      (ci) => ci.id === Number(params.id) && ci.cartId === cart.id,
    );
    if (!item) return err(404, "Cart item not found");
    const b = (await request.json()) as { quantity: number };
    if (b.quantity <= 0) return err(400, "Quantity must be greater than 0");
    item.quantity = b.quantity;
    return HttpResponse.json(toCartDTO(cart));
  }),
  http.delete(`${API}/cart/items/:id`, ({ request, params }) => {
    const guard = requireRole(request, ["CUSTOMER"]);
    if (guard instanceof HttpResponse) return guard;
    const cart = getOrCreateCart(guard.id);
    const i = db.cartItems.findIndex(
      (ci) => ci.id === Number(params.id) && ci.cartId === cart.id,
    );
    if (i === -1) return err(404, "Cart item not found");
    db.cartItems.splice(i, 1);
    return new HttpResponse(null, { status: 204 });
  }),
];

// --- addresses (CUSTOMER) ---
const addressHandlers = [
  http.get(`${API}/addresses`, ({ request }) => {
    const guard = requireRole(request, ["CUSTOMER"]);
    if (guard instanceof HttpResponse) return guard;
    return HttpResponse.json(
      db.addresses.filter((a) => a.userId === guard.id).map(toAddressDTO),
    );
  }),
  http.post(`${API}/addresses`, async ({ request }) => {
    const guard = requireRole(request, ["CUSTOMER"]);
    if (guard instanceof HttpResponse) return guard;
    const b = (await request.json()) as {
      city: string;
      street: string;
      houseNumber: string;
      apartment?: string;
      postalCode: string;
    };
    const row = { id: genId(), userId: guard.id, ...b };
    db.addresses.push(row);
    return HttpResponse.json(toAddressDTO(row), { status: 201 });
  }),
  http.patch(`${API}/addresses/:id`, async ({ request, params }) => {
    const guard = requireRole(request, ["CUSTOMER"]);
    if (guard instanceof HttpResponse) return guard;
    const row = db.addresses.find(
      (a) => a.id === Number(params.id) && a.userId === guard.id,
    );
    if (!row) return err(404, "Address not found");
    const b = (await request.json()) as Partial<{
      city: string;
      street: string;
      houseNumber: string;
      apartment: string;
      postalCode: string;
    }>;
    Object.assign(row, b);
    return HttpResponse.json(toAddressDTO(row));
  }),
  http.delete(`${API}/addresses/:id`, ({ request, params }) => {
    const guard = requireRole(request, ["CUSTOMER"]);
    if (guard instanceof HttpResponse) return guard;
    const i = db.addresses.findIndex(
      (a) => a.id === Number(params.id) && a.userId === guard.id,
    );
    if (i === -1) return err(404, "Address not found");
    db.addresses.splice(i, 1);
    return new HttpResponse(null, { status: 204 });
  }),
];

// --- orders ---
function deductStock(orderId: number): void {
  const items = db.orderItems.filter((oi) => oi.orderId === orderId);
  for (const item of items) {
    let remaining = item.quantity;
    const batches = db.batches
      .filter((b) => b.productId === item.productId && b.status === "ACTIVE")
      .sort((a, b) => a.expirationDate.localeCompare(b.expirationDate));
    for (const batch of batches) {
      if (remaining <= 0) break;
      const take = Math.min(batch.quantity, remaining);
      batch.quantity -= take;
      remaining -= take;
      if (batch.quantity === 0) batch.status = "INACTIVE";
    }
  }
}

function restock(orderId: number): void {
  const items = db.orderItems.filter((oi) => oi.orderId === orderId);
  for (const item of items) {
    db.batches.push({
      id: genId(),
      productId: item.productId,
      quantity: item.quantity,
      purchasePrice: 0,
      expirationDate: "2026-12-31",
      status: "ACTIVE",
      createdAt: new Date().toISOString(),
    });
  }
}

const orderHandlers = [
  http.post(`${API}/orders`, async ({ request }) => {
    const guard = requireRole(request, ["CUSTOMER"]);
    if (guard instanceof HttpResponse) return guard;
    const b = (await request.json()) as { addressId: number };
    const cart = getOrCreateCart(guard.id);
    const items = db.cartItems.filter((ci) => ci.cartId === cart.id);
    if (items.length === 0) return err(400, "Cart is empty");
    for (const ci of items) {
      const product = db.products.find((p) => p.id === ci.productId);
      if (!product || product.status === "INACTIVE") {
        return err(409, `Product "${product?.name ?? ci.productId}" is not available`);
      }
    }
    const now = new Date().toISOString();
    const order = {
      id: genId(),
      userId: guard.id,
      addressId: b.addressId,
      status: "PENDING_PAYMENT" as const,
      createdAt: now,
      updatedAt: now,
    };
    db.orders.push(order);
    for (const ci of items) {
      const product = db.products.find((p) => p.id === ci.productId)!;
      db.orderItems.push({
        id: genId(),
        orderId: order.id,
        productId: product.id,
        productName: product.name,
        unitPrice: product.price,
        quantity: ci.quantity,
      });
    }
    // clear the cart
    db.cartItems = db.cartItems.filter((ci) => ci.cartId !== cart.id);
    return HttpResponse.json(toOrderDTO(order), { status: 201 });
  }),

  http.get(`${API}/orders/me`, ({ request }) => {
    const guard = requireRole(request, ["CUSTOMER"]);
    if (guard instanceof HttpResponse) return guard;
    const url = new URL(request.url);
    const mine = db.orders
      .filter((o) => o.userId === guard.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const { page, size } = pageParams(url);
    return HttpResponse.json(paginate(mine.map(toOrderDTO), page, size));
  }),

  http.get(`${API}/orders`, ({ request }) => {
    const guard = requireRole(request, ["STAFF", "ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const url = new URL(request.url);
    const status = url.searchParams.get("status");
    let list = [...db.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (status) list = list.filter((o) => o.status === status);
    const { page, size } = pageParams(url);
    return HttpResponse.json(paginate(list.map(toOrderDTO), page, size));
  }),

  http.get(`${API}/orders/:id`, ({ request, params }) => {
    const user = currentUser(request);
    if (!user) return err(401, "Authentication required");
    const order = db.orders.find((o) => o.id === Number(params.id));
    if (!order) return err(404, "Order not found");
    if (user.role === "CUSTOMER" && order.userId !== user.id) {
      return err(403, "Not your order");
    }
    return HttpResponse.json(toOrderDTO(order));
  }),

  http.patch(`${API}/orders/:id/status`, async ({ request, params }) => {
    const guard = requireRole(request, ["STAFF", "ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const order = db.orders.find((o) => o.id === Number(params.id));
    if (!order) return err(404, "Order not found");
    const b = (await request.json()) as { status: typeof order.status };
    order.status = b.status;
    order.updatedAt = new Date().toISOString();
    return HttpResponse.json(toOrderDTO(order));
  }),

  http.post(`${API}/orders/:id/cancel`, ({ request, params }) => {
    const user = currentUser(request);
    if (!user) return err(401, "Authentication required");
    const order = db.orders.find((o) => o.id === Number(params.id));
    if (!order) return err(404, "Order not found");
    if (user.role === "CUSTOMER" && order.userId !== user.id) {
      return err(403, "Not your order");
    }
    if (["SHIPPED", "DELIVERED", "CANCELLED"].includes(order.status)) {
      return err(409, `Cannot cancel an order in ${order.status}`);
    }
    order.status = "CANCELLED";
    order.updatedAt = new Date().toISOString();
    return HttpResponse.json(toOrderDTO(order));
  }),
];

// --- payments ---
const paymentHandlers = [
  http.post(`${API}/payments`, async ({ request }) => {
    const guard = requireRole(request, ["CUSTOMER"]);
    if (guard instanceof HttpResponse) return guard;
    const b = (await request.json()) as { orderId: number; method: "CARD" | "CASH" };
    const order = db.orders.find((o) => o.id === b.orderId);
    if (!order) return err(404, "Order not found");
    if (order.userId !== guard.id) return err(403, "Not your order");
    const outcome = db.config.paymentOutcome;
    const payment = {
      id: genId(),
      orderId: order.id,
      status: outcome,
      method: b.method,
    };
    db.payments.push(payment);
    if (outcome === "SUCCESS") {
      order.status = "CONFIRMED";
      order.updatedAt = new Date().toISOString();
      deductStock(order.id);
    }
    return HttpResponse.json(toPaymentDTO(payment));
  }),

  http.post(`${API}/payments/:id/refund`, ({ request, params }) => {
    const guard = requireRole(request, ["STAFF", "ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const payment = db.payments.find((p) => p.id === Number(params.id));
    if (!payment) return err(404, "Payment not found");
    if (payment.status !== "SUCCESS") return err(409, "Only a successful payment can be refunded");
    const order = db.orders.find((o) => o.id === payment.orderId);
    if (order && ["SHIPPED", "DELIVERED"].includes(order.status)) {
      return err(409, "Cannot refund a shipped/delivered order");
    }
    payment.status = "REFUNDED";
    if (order) {
      order.status = "CANCELLED";
      order.updatedAt = new Date().toISOString();
      restock(order.id);
    }
    return HttpResponse.json(toPaymentDTO(payment));
  }),
];

// --- users (ADMIN) ---
const userHandlers = [
  http.get(`${API}/users`, ({ request }) => {
    const guard = requireRole(request, ["ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const { page, size } = pageParams(new URL(request.url));
    return HttpResponse.json(paginate(db.users.map(toUserDTO), page, size));
  }),
  http.post(`${API}/users`, async ({ request }) => {
    const guard = requireRole(request, ["ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const b = (await request.json()) as {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
      phone: string;
      role: Role;
    };
    if (db.users.some((u) => u.email === b.email)) return err(409, "Email already registered");
    const row: UserRow = {
      id: genId(),
      firstName: b.firstName,
      lastName: b.lastName,
      email: b.email,
      phone: b.phone,
      role: b.role,
      isActive: true,
      password: b.password,
    };
    db.users.push(row);
    if (row.role === "CUSTOMER") getOrCreateCart(row.id);
    return HttpResponse.json(toUserDTO(row), { status: 201 });
  }),
  http.patch(`${API}/users/:id/status`, async ({ request, params }) => {
    const guard = requireRole(request, ["ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const row = db.users.find((u) => u.id === Number(params.id));
    if (!row) return err(404, "User not found");
    const b = (await request.json()) as { isActive: boolean };
    row.isActive = b.isActive;
    return HttpResponse.json(toUserDTO(row));
  }),
  http.patch(`${API}/users/:id`, async ({ request, params }) => {
    const guard = requireRole(request, ["ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const row = db.users.find((u) => u.id === Number(params.id));
    if (!row) return err(404, "User not found");
    const b = (await request.json()) as Partial<{
      firstName: string;
      lastName: string;
      phone: string;
      role: Role;
    }>;
    Object.assign(row, b);
    return HttpResponse.json(toUserDTO(row));
  }),
  http.delete(`${API}/users/:id`, ({ request, params }) => {
    const guard = requireRole(request, ["ADMIN"]);
    if (guard instanceof HttpResponse) return guard;
    const i = db.users.findIndex((u) => u.id === Number(params.id));
    if (i === -1) return err(404, "User not found");
    db.users.splice(i, 1);
    return new HttpResponse(null, { status: 204 });
  }),
];

export const handlers = [
  ...authHandlers,
  ...catalogReadHandlers,
  ...catalogWriteHandlers,
  ...cartHandlers,
  ...addressHandlers,
  ...orderHandlers,
  ...paymentHandlers,
  ...userHandlers,
];
