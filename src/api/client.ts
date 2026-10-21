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
