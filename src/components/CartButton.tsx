import { t } from "@/i18n";
import { IconShoppingBag } from "@tabler/icons-react";
import { Link } from "react-router-dom";
import { useCart } from "@/api/cart";
import classes from "./CartButton.module.css";

/**
 * Basket pill with a live item count. Only mounted for authenticated customers.
 * Test hook: the count is in the text of the element wrapping [data-testid=header-cart].
 */
export function CartButton() {
  const { data } = useCart();
  const count = data?.items.reduce((n, i) => n + i.quantity, 0) ?? 0;

  return (
    <div>
      <Link to="/cart" className={classes.pill} aria-label={t("Basket, {0} items", count)} data-testid="header-cart">
        <IconShoppingBag size={19} stroke={1.8} />
        <span className={classes.label}>{t("Basket")}</span>
        <span key={count} className={`${classes.count} ${count === 0 ? classes.empty : ""}`}>
          {count}
        </span>
      </Link>
    </div>
  );
}
