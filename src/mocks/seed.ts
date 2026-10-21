import type { Db } from "./db";
import type { Status } from "@/types";

/** Populate the in-memory store with believable demo data. */
export function seedDb(db: Db, genId: () => number): void {
  const demoPassword = "password123";

  // --- users (one of each role) ---
  db.users.push(
    {
      id: genId(),
      firstName: "Casey",
      lastName: "Customer",
      email: "customer@demo.io",
      phone: "+1 555 0100",
      role: "CUSTOMER",
      isActive: true,
      password: demoPassword,
    },
    {
      id: genId(),
      firstName: "Sam",
      lastName: "Staff",
      email: "staff@demo.io",
      phone: "+1 555 0200",
      role: "STAFF",
      isActive: true,
      password: demoPassword,
    },
    {
      id: genId(),
      firstName: "Avery",
      lastName: "Admin",
      email: "admin@demo.io",
      phone: "+1 555 0300",
      role: "ADMIN",
      isActive: true,
      password: demoPassword,
    },
  );
  const customer = db.users[0];

  // --- categories ---
  const categoryDefs = [
    { name: "Dairy", description: "Milk, cheese & eggs" },
    { name: "Bakery", description: "Bread & pastries" },
    { name: "Produce", description: "Fruit & vegetables" },
    { name: "Beverages", description: "Drinks & juices" },
    { name: "Snacks", description: "Chips, nuts & treats" },
  ];
  const categoryByName: Record<string, number> = {};
  for (const c of categoryDefs) {
    const id = genId();
    categoryByName[c.name] = id;
    db.categories.push({ id, name: c.name, description: c.description, status: "ACTIVE" });
  }

  // --- product types (per category) ---
  const typeDefs: { name: string; category: string; status?: Status }[] = [
    { name: "Milk", category: "Dairy" },
    { name: "Cheese", category: "Dairy" },
    { name: "Eggs", category: "Dairy" },
    { name: "Bread", category: "Bakery" },
    { name: "Pastry", category: "Bakery" },
    { name: "Fruit", category: "Produce" },
    { name: "Vegetable", category: "Produce" },
    { name: "Juice", category: "Beverages" },
    { name: "Water", category: "Beverages" },
    { name: "Chips", category: "Snacks" },
    { name: "Nuts", category: "Snacks", status: "INACTIVE" },
  ];
  const typeByName: Record<string, number> = {};
  for (const t of typeDefs) {
    const id = genId();
    typeByName[t.name] = id;
    db.productTypes.push({
      id,
      name: t.name,
      description: `${t.name} products`,
      categoryId: categoryByName[t.category],
      status: t.status ?? "ACTIVE",
    });
  }

  // --- vendors ---
  const vendorDefs = [
    { name: "FreshFarm" },
    { name: "DailyBake" },
    { name: "GreenGrocer" },
    { name: "PureDrinks" },
    { name: "SnackCo", status: "INACTIVE" as Status },
  ];
  const vendorByName: Record<string, number> = {};
  for (const v of vendorDefs) {
    const id = genId();
    vendorByName[v.name] = id;
    db.vendors.push({ id, name: v.name, status: v.status ?? "ACTIVE" });
  }

  // --- products (mix of active/inactive) ---
  const productDefs: {
    name: string;
    type: string;
    vendor: string;
    price: number;
    status?: Status;
    stock?: number; // active-batch quantity; 0/undefined => out of stock
  }[] = [
    { name: "Whole Milk 1L", type: "Milk", vendor: "FreshFarm", price: 1.49, stock: 120 },
    { name: "Skimmed Milk 1L", type: "Milk", vendor: "FreshFarm", price: 1.39, stock: 90 },
    { name: "Cheddar Block 200g", type: "Cheese", vendor: "FreshFarm", price: 3.25, stock: 40 },
    { name: "Mozzarella 125g", type: "Cheese", vendor: "FreshFarm", price: 2.1, stock: 0, status: "INACTIVE" },
    { name: "Free-range Eggs x6", type: "Eggs", vendor: "FreshFarm", price: 2.49, stock: 60 },
    { name: "Sourdough Loaf", type: "Bread", vendor: "DailyBake", price: 2.99, stock: 30 },
    { name: "Wholegrain Bread", type: "Bread", vendor: "DailyBake", price: 1.95, stock: 45 },
    { name: "Croissant x4", type: "Pastry", vendor: "DailyBake", price: 3.5, stock: 25 },
    { name: "Cinnamon Roll", type: "Pastry", vendor: "DailyBake", price: 1.75, stock: 0, status: "INACTIVE" },
    { name: "Bananas 1kg", type: "Fruit", vendor: "GreenGrocer", price: 1.2, stock: 200 },
    { name: "Red Apples 1kg", type: "Fruit", vendor: "GreenGrocer", price: 1.8, stock: 150 },
    { name: "Strawberries 400g", type: "Fruit", vendor: "GreenGrocer", price: 2.75, stock: 35 },
    { name: "Carrots 1kg", type: "Vegetable", vendor: "GreenGrocer", price: 0.89, stock: 180 },
    { name: "Broccoli", type: "Vegetable", vendor: "GreenGrocer", price: 1.1, stock: 70 },
    { name: "Orange Juice 1L", type: "Juice", vendor: "PureDrinks", price: 2.2, stock: 80 },
    { name: "Apple Juice 1L", type: "Juice", vendor: "PureDrinks", price: 2.0, stock: 65 },
    { name: "Sparkling Water 6x500ml", type: "Water", vendor: "PureDrinks", price: 3.0, stock: 50 },
    { name: "Still Water 2L", type: "Water", vendor: "PureDrinks", price: 0.95, stock: 140 },
    { name: "Salted Chips 150g", type: "Chips", vendor: "SnackCo", price: 1.6, stock: 100 },
    { name: "Mixed Nuts 250g", type: "Nuts", vendor: "SnackCo", price: 4.2, stock: 0, status: "INACTIVE" },
  ];

  for (const p of productDefs) {
    const productId = genId();
    const status: Status = p.status ?? "ACTIVE";
    db.products.push({
      id: productId,
      name: p.name,
      description: `${p.name} — fresh and tasty.`,
      price: p.price,
      status,
      productTypeId: typeByName[p.type],
      vendorId: vendorByName[p.vendor],
    });
    const stock = p.stock ?? 0;
    if (stock > 0) {
      db.batches.push({
        id: genId(),
        productId,
        quantity: stock,
        purchasePrice: Number((p.price * 0.6).toFixed(2)),
        expirationDate: "2026-12-31",
        status: "ACTIVE",
        createdAt: "2026-10-01T09:00:00.000Z",
      });
    }
  }

  // --- customer address ---
  const address = {
    id: genId(),
    userId: customer.id,
    city: "Springfield",
    street: "Evergreen Terrace",
    houseNumber: "742",
    apartment: undefined as string | undefined,
    postalCode: "49007",
  };
  db.addresses.push(address);

  // --- a historical delivered order + successful payment ---
  const firstProduct = db.products[0];
  const secondProduct = db.products[9];
  const order = {
    id: genId(),
    userId: customer.id,
    addressId: address.id,
    status: "DELIVERED" as const,
    createdAt: "2026-10-05T14:30:00.000Z",
    updatedAt: "2026-10-07T11:00:00.000Z",
  };
  db.orders.push(order);
  db.orderItems.push(
    {
      id: genId(),
      orderId: order.id,
      productId: firstProduct.id,
      productName: firstProduct.name,
      unitPrice: firstProduct.price,
      quantity: 2,
    },
    {
      id: genId(),
      orderId: order.id,
      productId: secondProduct.id,
      productName: secondProduct.name,
      unitPrice: secondProduct.price,
      quantity: 3,
    },
  );
  db.payments.push({
    id: genId(),
    orderId: order.id,
    status: "SUCCESS",
    method: "CARD",
  });
}
