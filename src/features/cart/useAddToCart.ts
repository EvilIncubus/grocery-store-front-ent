import { t, tr } from "@/i18n";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { notifications } from "@mantine/notifications";
import type { Product } from "@/types";
import { useAddCartItem } from "@/api/cart";
import { useAuth } from "@/auth/AuthContext";

/** A product + quantity stashed in router state when an anonymous user tries to add to cart. */
export interface PendingAdd {
  productId: number;
  quantity: number;
}

/**
 * Centralized add-to-cart gating:
 * - inactive / out-of-stock → blocked with a toast
 * - anonymous (or non-customer) → redirect to /login carrying a `pendingAdd`
 *   so the login flow (FE-10) can resume the action
 * - customer → POST /cart/items + toast; 409 (became unavailable) handled gracefully
 */
export function useAddToCart() {
  const { isAuthenticated, user } = useAuth();
  const addItem = useAddCartItem();
  const navigate = useNavigate();
  const location = useLocation();
  const [lastAddedId, setLastAddedId] = useState<number | null>(null);

  // the "Added" tick on a card fades back to "Add" after a moment
  useEffect(() => {
    if (lastAddedId === null) return;
    const t = setTimeout(() => setLastAddedId(null), 1800);
    return () => clearTimeout(t);
  }, [lastAddedId]);

  const add = (product: Product, quantity = 1) => {
    if (product.status === "INACTIVE" || product.availableQuantity <= 0) {
      notifications.show({ color: "red", message: t("{0} is unavailable", tr(product.name)) });
      return;
    }

    if (!isAuthenticated || user?.role !== "CUSTOMER") {
      const pendingAdd: PendingAdd = { productId: product.id, quantity };
      navigate("/login", { state: { from: location.pathname, pendingAdd } });
      return;
    }

    addItem.mutate(
      { productId: product.id, quantity },
      {
        onSuccess: () => {
          setLastAddedId(product.id);
          notifications.show({
            color: "forest",
            title: t("Added to your basket"),
            message: `${quantity > 1 ? `${quantity} × ` : ""}${product.name}`,
          });
        },
        onError: (e) => {
          const status = (e as { response?: { status?: number } })?.response?.status;
          notifications.show({
            color: "red",
            message:
              status === 409 ? t("{0} is no longer available", tr(product.name)) : t("Couldn't add to cart"),
          });
        },
      },
    );
  };

  return {
    add,
    isPending: addItem.isPending,
    pendingProductId: addItem.variables?.productId,
    lastAddedId,
  };
}
