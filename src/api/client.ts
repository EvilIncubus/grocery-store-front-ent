import axios from "axios";
import { authStorage } from "@/auth/authStorage";

/** Shared axios instance. Base URL is env-driven so the mock→real swap is config-only. */
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE ?? "/api",
  headers: { "Content-Type": "application/json" },
});

// Attach the Bearer token (if any) to every request.
apiClient.interceptors.request.use((config) => {
  const token = authStorage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// A 401 on a request that carried a token means the session expired or the user was blocked:
// drop the token and send the user to the login page.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const sentToken = Boolean(error?.config?.headers?.Authorization);
    if (status === 401 && sentToken && authStorage.getToken()) {
      authStorage.clear();
      const isSessionRestore = String(error?.config?.url ?? "").endsWith("/auth/me");
      if (!isSessionRestore && !window.location.pathname.startsWith("/login")) {
        window.location.assign("/login");
      }
    }
    return Promise.reject(error);
  },
);
