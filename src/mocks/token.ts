import type { Role } from "@/types";

function b64url(s: string): string {
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Build a JWT-shaped mock token carrying sub (email) + role, decodable by auth/jwt.ts. */
export function encodeToken(sub: string, role: Role): string {
  const header = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = b64url(JSON.stringify({ sub, role }));
  return `${header}.${payload}.mock-signature`;
}
