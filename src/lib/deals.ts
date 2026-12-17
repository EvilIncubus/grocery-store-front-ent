import type { CartItem } from "@/types";
import { formatMoney } from "./format";

/** "2 × $1.50 rescue deal + 1 × $3.00" for a basket line partly on a use-by deal; null otherwise. */
export function dealBreakdown(item: Pick<CartItem, "quantity" | "unitPrice" | "dealPrice" | "dealQuantity">): string | null {
  if (!item.dealQuantity || item.dealPrice == null) return null;
  const rest = item.quantity - item.dealQuantity;
  const deal = `${item.dealQuantity} × ${formatMoney(item.dealPrice)} rescue deal`;
  return rest > 0 ? `${deal} + ${rest} × ${formatMoney(item.unitPrice)}` : deal;
}
