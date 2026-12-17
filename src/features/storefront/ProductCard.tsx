import { t, locale, tr } from "@/i18n";
import { Badge, Button, Text } from "@mantine/core";
import { IconCheck, IconFlame, IconPlus } from "@tabler/icons-react";
import { Link } from "react-router-dom";
import type { Product } from "@/types";
import { daysUntil, formatMoney } from "@/lib/format";
import { ProductImage } from "./ProductImage";
import { FavouriteButton } from "@/components/FavouriteButton";
import { Stars } from "@/components/Stars";
import classes from "./ProductCard.module.css";

interface Props {
  product: Product;
  onAdd?: (product: Product) => void;
  adding?: boolean;
  /** briefly show a tick after a successful add */
  added?: boolean;
  /** test id of the card; the main catalog keeps "product-card", other shelves use their own */
  testId?: string;
}

export const LOW_STOCK = 5;

/** Small flag in the picture's corner: sold out, almost gone or unavailable. */
export function StockFlag({ product, size = "md" }: { product: Product; size?: "sm" | "md" | "lg" }) {
  if (product.deal && product.status === "ACTIVE" && product.availableQuantity > 0) {
    return (
      <Badge color="tangerine" variant="filled" size={size} leftSection={<IconFlame size={12} />}>
        −{product.deal.percent}%
      </Badge>
    );
  }
  if (product.status === "INACTIVE") {
    return <Badge color="gray" variant="filled" size={size}>{t("Unavailable")}</Badge>;
  }
  if (product.availableQuantity <= 0) {
    return <Badge color="dark" variant="filled" size={size}>{t("Sold out")}</Badge>;
  }
  if (product.availableQuantity <= LOW_STOCK) {
    return <Badge color="berry" variant="filled" size={size}>{t("Only {0} left", product.availableQuantity)}</Badge>;
  }
  return null;
}

/** Storefront catalog card. Inactive or out-of-stock products can't be added. */
/** "Use by Thu" for the next week, otherwise a short date. */
export function useByLabel(until: string): string {
  const days = daysUntil(until);
  if (days <= 0) return t("today");
  if (days === 1) return t("tomorrow");
  return new Date(`${until}T12:00:00`).toLocaleDateString(locale, { weekday: "long" });
}

/** Price with the use-by deal applied: deal price, the regular one struck through, and how long it lasts. */
export function DealPrice({ product, size = 22 }: { product: Product; size?: number }) {
  const deal = product.deal;
  if (!deal) {
    return (
      <Text className="price" fz={size} c="var(--brand-text)">
        {formatMoney(product.price)}
      </Text>
    );
  }
  return (
    <div className={classes.dealPrice}>
      <div className={classes.dealRow}>
        <Text className="price" fz={size} c="tangerine.8">
          {formatMoney(deal.price)}
        </Text>
        <Text component="s" fz="sm" c="dimmed">
          {formatMoney(product.price)}
        </Text>
      </div>
      <Text fz={11.5} c="dimmed" lh={1.2}>
        {t("{0} at this price · use by {1}", deal.quantity, useByLabel(deal.until))}
      </Text>
    </div>
  );
}

export function ProductCard({ product, onAdd, adding, added, testId = "product-card" }: Props) {
  const inactive = product.status === "INACTIVE";
  const outOfStock = product.availableQuantity <= 0;
  const unbuyable = inactive || outOfStock;

  return (
    <article
      className={`${classes.card} ${unbuyable ? classes.dim : ""}`}
      data-testid={testId}
      data-product-id={product.id}
    >
      <div className={classes.media}>
        <span className={classes.flag}>
          <StockFlag product={product} size="sm" />
        </span>
        <ProductImage src={product.imageUrl} alt={tr(product.name)} />
        <span className={classes.heart}>
          <FavouriteButton productId={product.id} name={tr(product.name)} size={34} />
        </span>
      </div>

      <div className={classes.body}>
        <span className={classes.meta}>{tr(product.productType.name)}</span>
        <Link to={`/product/${product.id}`} className={classes.name}>
          {tr(product.name)}
        </Link>
        <Text fz="xs" c="dimmed" lineClamp={1}>
          {tr(product.vendor.name)}
        </Text>
        <Stars rating={product.rating} count={product.reviewCount} />
      </div>

      <div className={classes.footer}>
        <DealPrice product={product} />
        {onAdd && (
          <Button
            className={classes.add}
            size="sm"
            color={added ? "forest" : "tangerine"}
            variant={unbuyable ? "default" : "filled"}
            leftSection={added ? <IconCheck size={16} stroke={2.5} /> : <IconPlus size={16} stroke={2.5} />}
            data-testid={testId === "product-card" ? "add-to-cart" : `${testId}-add`}
            aria-label={t("Add {0} to basket", tr(product.name))}
            disabled={unbuyable}
            loading={adding}
            onClick={() => onAdd(product)}
          >
            {unbuyable ? t("Sold out") : added ? t("Added") : t("Add")}
          </Button>
        )}
      </div>
    </article>
  );
}
