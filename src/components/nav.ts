import type { Role } from "@/types";

export interface NavItem {
  to: string;
  label: string;
}

/** Back-office nav per role. Admin = all staff items + Users + Hard delete. */
export function getNavItems(role: Role): NavItem[] {
  const staff: NavItem[] = [
    { to: "/staff", label: "Dashboard" },
    { to: "/staff/categories", label: "Categories" },
    { to: "/staff/product-types", label: "Product types" },
    { to: "/staff/products", label: "Products" },
    { to: "/staff/vendors", label: "Vendors" },
    { to: "/staff/batches", label: "Batches" },
    { to: "/staff/orders", label: "Orders" },
  ];
  if (role === "ADMIN") {
    return [
      { to: "/admin", label: "Admin home" },
      ...staff,
      { to: "/admin/users", label: "Users" },
      { to: "/admin/hard-delete", label: "Hard delete" },
    ];
  }
  return staff;
}
