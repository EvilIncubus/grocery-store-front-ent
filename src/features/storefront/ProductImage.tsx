import { useState } from "react";
import { resolveAssetUrl } from "@/lib/assets";
import fallback from "@/assets/art/placeholder.svg";

/** Product illustration with a matching fallback when there is no picture or it fails to load. */
export function ProductImage({ src, alt, className }: { src?: string | null; alt: string; className?: string }) {
  const [broken, setBroken] = useState(false);
  const url = !src || broken ? fallback : resolveAssetUrl(src);
  return (
    <img
      src={url}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      onError={() => setBroken(true)}
    />
  );
}
