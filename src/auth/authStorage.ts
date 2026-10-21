/**
 * Single source of truth for the JWT token in the browser.
 * The axios interceptor and the AuthContext both read/write through here.
 */
const TOKEN_KEY = "gs_token";

export const authStorage = {
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },
  setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  },
  clear(): void {
    localStorage.removeItem(TOKEN_KEY);
  },
};
