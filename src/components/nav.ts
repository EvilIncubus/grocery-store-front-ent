import type { Icon } from "@tabler/icons-react";
import {
  IconBox,
  IconBuildingStore,
  IconChartBar,
  IconCategory,
  IconClipboardList,
  IconHome,
  IconPackages,
  IconTags,
  IconTrash,
  IconUsers,
} from "@tabler/icons-react";
import type { Role } from "@/types";

export interface NavItem {
  to: string;
  label: string;
  icon: Icon;
}

/** Back-office nav per role. Admin = all staff items + Users + Hard delete. */
export function getNavItems(role: Role): NavItem[] {
  const staff: NavItem[] = [
    { to: "/staff", label: "Dashboard", icon: IconHome },
    { to: "/staff/analytics", label: "Analytics", icon: IconChartBar },
    { to: "/staff/orders", label: "Orders", icon: IconClipboardList },
    { to: "/staff/products", label: "Products", icon: IconBox },
    { to: "/staff/batches", label: "Batches", icon: IconPackages },
    { to: "/staff/categories", label: "Categories", icon: IconCategory },
    { to: "/staff/product-types", label: "Product types", icon: IconTags },
    { to: "/staff/vendors", label: "Vendors", icon: IconBuildingStore },
  ];
  if (role === "ADMIN") {
    return [
      { to: "/admin", label: "Admin home", icon: IconHome },
      ...staff.slice(1),
      { to: "/admin/users", label: "Users", icon: IconUsers },
      { to: "/admin/hard-delete", label: "Hard delete", icon: IconTrash },
    ];
  }
  return staff;
}
