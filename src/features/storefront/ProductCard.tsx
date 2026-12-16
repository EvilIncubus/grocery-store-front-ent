import { Badge, Button, Text } from "@mantine/core";
import { IconCheck, IconPlus } from "@tabler/icons-react";
import { Link } from "react-router-dom";
import type { Product } from "@/types";
import { formatMoney } from "@/lib/format";
import { ProductImage } from "./ProductImage";
import classes from "./ProductCard.module.css";

interface Props {
  product: Product;
  onAdd?: (product: Product) => void;
  adding?: boolean;
  /** briefly show a tick after a successful add */
  added?: boolean;
}

export const LOW_STOCK = 5;

/** Small flag in the picture's corner: sold out, almost gone or unavailable. */
export function StockFlag({ product, size = "md" }: { product: Product; size?: "sm" | "md" | "lg" }) {
  if (product.status === "INACTIVE") {
    return <Badge color="gray" variant="filled" size={size}>Unavailable</Badge>;
  }
  if (product.availableQuantity <= 0) {
    return <Badge color="dark" variant="filled" size={size}>Sold out</Badge>;
  }
  if (product.availableQuantity <= LOW_STOCK) {
    return <Badge color="berry" variant="filled" size={size}>Only {product.availableQuantity} left</Badge>;
  }
  return null;
}

/** Storefront catalog card. Inactive or out-of-stock products can't be added. */
export function ProductCard({ product, onAdd, adding, added }: Props) {
  const inactive = product.status === "INACTIVE";
  const outOfStock = product.availableQuantity <= 0;
  const unbuyable = inactive || outOfStock;

  return (
    <article
      className={`${classes.card} ${unbuyable ? classes.dim : ""}`}
      data-testid="product-card"
      data-product-id={product.id}
    >
      <div className={classes.media}>
        <span className={classes.flag}>
          <StockFlag product={product} size="sm" />
        </span>
        <ProductImage src={product.imageUrl} alt={product.name} />
      </div>

      <div className={classes.body}>
        <span className={classes.meta}>{product.productType.name}</span>
        <Link to={`/product/${product.id}`} className={classes.name}>
          {product.name}
        </Link>
        <Text fz="xs" c="dimmed" lineClamp={1}>
          {product.vendor.name}
        </Text>
      </div>

      <div className={classes.footer}>
        <Text className="price" fz={22} c="forest.9">
          {formatMoney(product.price)}
        </Text>
        {onAdd && (
          <Button
            className={classes.add}
            size="sm"
            color={added ? "forest" : "tangerine"}
            variant={unbuyable ? "default" : "filled"}
            leftSection={added ? <IconCheck size={16} stroke={2.5} /> : <IconPlus size={16} stroke={2.5} />}
            data-testid="add-to-cart"
            aria-label={`Add ${product.name} to basket`}
            disabled={unbuyable}
            loading={adding}
            onClick={() => onAdd(product)}
          >
            {unbuyable ? "Sold out" : added ? "Added" : "Add"}
          </Button>
        )}
      </div>
    </article>
  );
}
