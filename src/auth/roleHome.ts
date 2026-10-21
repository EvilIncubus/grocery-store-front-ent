import type { Role } from "@/types";

/** Where each role lands after login. */
export function roleHome(role: Role): string {
  switch (role) {
    case "ADMIN":
      return "/admin";
    case "STAFF":
      return "/staff";
    case "CUSTOMER":
    default:
      return "/";
  }
}
