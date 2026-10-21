/* Runtime smoke test of the mock data layer (run with: npx vite-node scripts/smoke-data.ts). */
import {
  db,
  toProductDTO,
  toCartDTO,
  toOrderDTO,
  toUserDTO,
  getOrCreateCart,
  availableQuantity,
  paginate,
} from "@/mocks/db";
import { encodeToken } from "@/mocks/token";
import { decodeJwt } from "@/auth/jwt";

let failures = 0;
function check(name: string, cond: boolean) {
  if (!cond) {
    failures++;
    console.error("  ✗ " + name);
  } else {
    console.log("  ✓ " + name);
  }
}

console.log("Seed loaded:");
check("users seeded (3)", db.users.length === 3);
check("categories seeded", db.categories.length === 5);
check("products seeded (20)", db.products.length === 20);
check("batches exist", db.batches.length > 0);
check("one historical order", db.orders.length === 1);

console.log("Mappers:");
const p = db.products[0];
const dto = toProductDTO(p);
check("product dto has name", typeof dto.name === "string" && dto.name.length > 0);
check("product dto has type name", dto.productType.name !== "—");
check("product dto has vendor name", dto.vendor.name !== "—");
check("active product has stock", dto.availableQuantity > 0);

const inactive = db.products.find((x) => x.status === "INACTIVE");
check("inactive product exists", !!inactive);
check("inactive product has 0 stock", inactive ? availableQuantity(inactive.id) === 0 : false);

console.log("User DTO hides password:");
const u = toUserDTO(db.users[0]);
check("no password key", !("password" in u));

console.log("Token round-trip:");
const token = encodeToken("customer@demo.io", "CUSTOMER");
const claims = decodeJwt(token);
check("decodes sub", claims?.sub === "customer@demo.io");
check("decodes role", claims?.role === "CUSTOMER");

console.log("Cart ops:");
const customer = db.users[0];
const cart = getOrCreateCart(customer.id);
db.cartItems.push({ id: 9991, cartId: cart.id, productId: p.id, quantity: 2 });
const cartDto = toCartDTO(cart);
check("cart item present", cartDto.items.length === 1);
check("line total correct", cartDto.items[0].lineTotal === Math.round(p.price * 2 * 100) / 100);
check("cart total correct", cartDto.total === cartDto.items[0].lineTotal);

console.log("Order mapper:");
const orderDto = toOrderDTO(db.orders[0]);
check("order has items", orderDto.items.length === 2);
check("order total > 0", orderDto.totalPrice > 0);

console.log("Pagination:");
const page = paginate(db.products.map(toProductDTO), 0, 8);
check("page size honored", page.content.length === 8);
check("totalElements correct", page.totalElements === 20);
check("totalPages correct", page.totalPages === 3);
check("not last page", page.last === false);

console.log(failures === 0 ? "\nALL SMOKE CHECKS PASSED" : `\n${failures} SMOKE CHECK(S) FAILED`);
if (failures > 0) process.exit(1);
