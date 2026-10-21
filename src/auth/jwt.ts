import type { Role } from "@/types";

export interface JwtClaims {
  sub: string; // email
  role: Role;
}

/** Decode a JWT payload (no signature verification — client-side display only). */
export function decodeJwt(token: string): JwtClaims | null {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const json = atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"));
    const payload = JSON.parse(json) as { sub?: unknown; role?: unknown };
    if (typeof payload.sub === "string" && typeof payload.role === "string") {
      return { sub: payload.sub, role: payload.role as Role };
    }
    return null;
  } catch {
    return null;
  }
}
