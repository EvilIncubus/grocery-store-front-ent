import { ActionIcon, Indicator } from "@mantine/core";
import { IconShoppingCart } from "@tabler/icons-react";
import { Link } from "react-router-dom";
import { useCart } from "@/api/cart";

/** Cart icon with a live item-count badge. Only mounted for authenticated customers. */
export function CartButton() {
  const { data } = useCart();
  const count = data?.items.reduce((n, i) => n + i.quantity, 0) ?? 0;

  return (
    <Indicator label={count} size={16} disabled={count === 0} color="red" offset={4}>
      <ActionIcon
        component={Link}
        to="/cart"
        variant="light"
        size="lg"
        aria-label="Cart"
        data-testid="header-cart"
      >
        <IconShoppingCart size={20} />
      </ActionIcon>
    </Indicator>
  );
}
