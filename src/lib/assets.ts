const API_BASE: string = import.meta.env.VITE_API_BASE ?? "/api";

/**
 * Backend image URLs are relative to the API root (e.g. "/images/products/x.jpg" or "/media/products/y.png").
 * Absolute URLs (http/https/data) are returned untouched.
 */
export function resolveAssetUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  if (/^(https?:|data:|blob:)/.test(url)) return url;
  if (import.meta.env.VITE_USE_MOCKS === "true") return url;
  return API_BASE.replace(/\/$/, "") + (url.startsWith("/") ? url : `/${url}`);
}
