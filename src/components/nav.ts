import { t } from "@/i18n";
import type { Icon } from "@tabler/icons-react";
import {
  IconBox,
  IconBuildingStore,
  IconChartBar,
  IconClockHour4,
  IconCategory,
  IconClipboardList,
  IconHome,
  IconLayoutKanban,
  IconMail,
  IconPackages,
  IconTags,
  IconTicket,
  IconTrash,
  IconTruckDelivery,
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
    { to: "/staff", label: t("Dashboard"), icon: IconHome },
    { to: "/staff/analytics", label: t("Analytics"), icon: IconChartBar },
    { to: "/staff/orders", label: t("Orders"), icon: IconClipboardList },
    { to: "/staff/board", label: t("Picking board"), icon: IconLayoutKanban },
    { to: "/staff/products", label: t("Products"), icon: IconBox },
    { to: "/staff/batches", label: t("Batches"), icon: IconPackages },
    { to: "/staff/restock", label: t("Restock"), icon: IconTruckDelivery },
    { to: "/staff/waste", label: t("Expiry & waste"), icon: IconClockHour4 },
    { to: "/staff/promos", label: t("Promo codes"), icon: IconTicket },
    { to: "/staff/outbox", label: t("Emails"), icon: IconMail },
    { to: "/staff/categories", label: t("Categories"), icon: IconCategory },
    { to: "/staff/product-types", label: t("Product types"), icon: IconTags },
    { to: "/staff/vendors", label: t("Vendors"), icon: IconBuildingStore },
  ];
  if (role === "ADMIN") {
    return [
      { to: "/admin", label: t("Admin home"), icon: IconHome },
      ...staff.slice(1),
      { to: "/admin/users", label: t("Users"), icon: IconUsers },
      { to: "/admin/hard-delete", label: t("Hard delete"), icon: IconTrash },
    ];
  }
  return staff;
}
