import type {
  Role,
  Status,
  OrderStatus,
  PaymentState,
  PaymentMethod,
  PageResponse,
  Product,
  Category,
  ProductType,
  Vendor,
  CategoryTree,
  Batch,
  Cart,
  CartItem,
  Order,
  Address,
  User,
  Payment,
} from "@/types";
import { seedDb } from "./seed";

// --- internal row shapes (what the "database" stores) ---
export interface UserRow {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: Role;
  isActive: boolean;
  password: string; // internal only — never serialized
}
export interface CategoryRow {
  id: number;
  name: string;
  description: string;
  status: Status;
}
export interface ProductTypeRow {
  id: number;
  name: string;
  description: string;
  categoryId: number;
  status: Status;
}
export interface VendorRow {
  id: number;
  name: string;
  status: Status;
}
export interface ProductRow {
  id: number;
  name: string;
  description: string;
  price: number;
  status: Status;
  productTypeId: number;
  vendorId: number;
  imageUrl?: string;
}
export interface BatchRow {
  id: number;
  productId: number;
  quantity: number;
  purchasePrice: number;
  expirationDate: string;
  status: Status;
  createdAt: string;
}
export interface CartRow {
  id: number;
  userId: number;
}
export interface CartItemRow {
  id: number;
  cartId: number;
  productId: number;
  quantity: number;
}
export interface AddressRow {
  id: number;
  userId: number;
  city: string;
  street: string;
  houseNumber: string;
  apartment?: string;
  postalCode: string;
}
export interface OrderRow {
  id: number;
  userId: number;
  addressId: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}
export interface OrderItemRow {
  id: number;
  orderId: number;
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
}
export interface PaymentRow {
  id: number;
  orderId: number;
  status: PaymentState;
  method: PaymentMethod;
}

export interface Db {
  _seq: number;
  users: UserRow[];
  categories: CategoryRow[];
  productTypes: ProductTypeRow[];
  vendors: VendorRow[];
  products: ProductRow[];
  batches: BatchRow[];
  carts: CartRow[];
  cartItems: CartItemRow[];
  addresses: AddressRow[];
  orders: OrderRow[];
  orderItems: OrderItemRow[];
  payments: PaymentRow[];
  config: { paymentOutcome: "SUCCESS" | "FAILED" };
}

export const db: Db = {
  _seq: 0,
  users: [],
  categories: [],
  productTypes: [],
  vendors: [],
  products: [],
  batches: [],
  carts: [],
  cartItems: [],
  addresses: [],
  orders: [],
  orderItems: [],
  payments: [],
  config: { paymentOutcome: "SUCCESS" },
};

export function genId(): number {
  return ++db._seq;
}

// --- derived helpers / mappers ---
export function availableQuantity(productId: number): number {
  return db.batches
    .filter((b) => b.productId === productId && b.status === "ACTIVE")
    .reduce((sum, b) => sum + b.quantity, 0);
}

export function toUserDTO(u: UserRow): User {
  const { password: _pw, ...rest } = u;
  return rest;
}

export function toProductDTO(p: ProductRow): Product {
  const type = db.productTypes.find((t) => t.id === p.productTypeId);
  const vendor = db.vendors.find((v) => v.id === p.vendorId);
  return {
    id: p.id,
    name: p.name,
    description: p.description,
    price: p.price,
    status: p.status,
    availableQuantity: availableQuantity(p.id),
    productType: { id: type?.id ?? 0, name: type?.name ?? "—" },
    vendor: { id: vendor?.id ?? 0, name: vendor?.name ?? "—" },
    imageUrl: p.imageUrl,
  };
}

export function toCategoryDTO(c: CategoryRow): Category {
  return { id: c.id, name: c.name, description: c.description, status: c.status };
}

export function toProductTypeDTO(t: ProductTypeRow): ProductType {
  return {
    id: t.id,
    name: t.name,
    description: t.description,
    categoryId: t.categoryId,
    status: t.status,
  };
}

export function toVendorDTO(v: VendorRow): Vendor {
  return { id: v.id, name: v.name, status: v.status };
}

export function toBatchDTO(b: BatchRow): Batch {
  return {
    id: b.id,
    productId: b.productId,
    quantity: b.quantity,
    purchasePrice: b.purchasePrice,
    expirationDate: b.expirationDate,
    status: b.status,
    createdAt: b.createdAt,
    stage: "IN_STOCK",
    initialQuantity: b.quantity,
    receivedAt: b.createdAt,
    productName: db.products.find((p) => p.id === b.productId)?.name ?? `#${b.productId}`,
    vendorName: "",
  };
}

export function toCategoryTree(): CategoryTree[] {
  return db.categories.map((c) => ({
    ...toCategoryDTO(c),
    productTypes: db.productTypes
      .filter((t) => t.categoryId === c.id)
      .map((t) => ({ id: t.id, name: t.name, status: t.status })),
  }));
}

export function getOrCreateCart(userId: number): CartRow {
  let cart = db.carts.find((c) => c.userId === userId);
  if (!cart) {
    cart = { id: genId(), userId };
    db.carts.push(cart);
  }
  return cart;
}

export function toCartDTO(cart: CartRow): Cart {
  const items: CartItem[] = db.cartItems
    .filter((ci) => ci.cartId === cart.id)
    .map((ci) => {
      const product = db.products.find((p) => p.id === ci.productId);
      const unitPrice = product?.price ?? 0;
      return {
        id: ci.id,
        productId: ci.productId,
        productName: product?.name ?? "—",
        unitPrice,
        quantity: ci.quantity,
        lineTotal: round2(unitPrice * ci.quantity),
        status: product?.status ?? "INACTIVE",
      };
    });
  const total = round2(items.reduce((sum, i) => sum + i.lineTotal, 0));
  return { id: cart.id, items, total };
}

export function toOrderDTO(o: OrderRow): Order {
  const items = db.orderItems
    .filter((oi) => oi.orderId === o.id)
    .map((oi) => ({
      productId: oi.productId,
      productName: oi.productName,
      unitPrice: oi.unitPrice,
      quantity: oi.quantity,
      lineTotal: round2(oi.unitPrice * oi.quantity),
    }));
  return {
    id: o.id,
    userId: o.userId,
    addressId: o.addressId,
    status: o.status,
    totalPrice: round2(items.reduce((sum, i) => sum + i.lineTotal, 0)),
    items,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
  };
}

export function toAddressDTO(a: AddressRow): Address {
  return {
    id: a.id,
    city: a.city,
    street: a.street,
    houseNumber: a.houseNumber,
    apartment: a.apartment,
    postalCode: a.postalCode,
  };
}

export function toPaymentDTO(p: PaymentRow): Payment {
  return { id: p.id, orderId: p.orderId, status: p.status, method: p.method };
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function paginate<T>(all: T[], page: number, size: number): PageResponse<T> {
  const start = page * size;
  const content = all.slice(start, start + size);
  const totalPages = Math.max(1, Math.ceil(all.length / size));
  return {
    content,
    page,
    size,
    totalElements: all.length,
    totalPages,
    last: page >= totalPages - 1,
  };
}

// Populate the store once on module load.
seedDb(db, genId);
