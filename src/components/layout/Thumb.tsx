import { ProductImage } from "@/features/storefront/ProductImage";

/** Small rounded product picture for tables and summaries. */
export function Thumb({ src, alt, size = 56 }: { src?: string | null; alt: string; size?: number }) {
  return (
    <span style={{ display: "block", width: size, height: size, borderRadius: size * 0.3, overflow: "hidden", flex: "none" }}>
      <ProductImage src={src} alt={alt} />
    </span>
  );
}
