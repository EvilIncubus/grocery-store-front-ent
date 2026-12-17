import { t, plural } from "@/i18n";
import { notifications } from "@mantine/notifications";
import { useLocation, useNavigate } from "react-router-dom";
import type { BasketFill } from "@/types";
import { apiMessage, useAddRecipe, useIsCustomer } from "@/api/shop";

export function notifyFill(result: BasketFill, what: string) {
  const skipped = result.skipped.length ? t(" Left out: {0}.", result.skipped.join(", ")) : "";
  notifications.show({
    color: result.added > 0 ? "green" : "orange",
    title: result.added > 0 ? t("{0} added to your basket", what) : t("Nothing could be added"),
    message: t("{0} {1} added.{2}", result.added, plural(result.added, "product", "products"), skipped),
  });
}

/** "Add all ingredients": sends guests to log in first. */
export function useRecipeBasket() {
  const customer = useIsCustomer();
  const navigate = useNavigate();
  const location = useLocation();
  const addRecipe = useAddRecipe();
  const add = (slug: string, title: string) => {
    if (!customer) {
      navigate("/login", { state: { from: location } });
      return;
    }
    addRecipe.mutate(slug, {
      onSuccess: (r) => notifyFill(r, title),
      onError: (e) => notifications.show({ color: "red", message: apiMessage(e) ?? t("Couldn't add the recipe") }),
    });
  };
  return { add, pending: addRecipe.isPending };
}
