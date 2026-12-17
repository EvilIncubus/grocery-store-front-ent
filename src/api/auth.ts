import { lang } from "@/i18n";
import { apiClient } from "./client";
import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  User,
} from "@/types";

export async function login(body: LoginRequest): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>("/auth/login", { ...body, language: lang });
  return data;
}

/** The server's message when an account must confirm its email before logging in. */
export const EMAIL_NOT_CONFIRMED = "Please confirm your email first. We sent you a code.";

export function needsConfirmation(error: unknown): boolean {
  const res = (error as { response?: { status?: number; data?: { message?: string } } } | null)?.response;
  return res?.status === 403 && res.data?.message === EMAIL_NOT_CONFIRMED;
}

export async function verifyEmail(email: string, code: string): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>("/auth/verify", { email, code });
  return data;
}

export async function resendCode(email: string): Promise<void> {
  await apiClient.post("/auth/resend-code", { email, language: lang });
}

export async function register(body: RegisterRequest): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>("/auth/register", { ...body, language: lang });
  return data;
}

export async function fetchMe(): Promise<User> {
  const { data } = await apiClient.get<{ user: User }>("/auth/me");
  return data.user;
}

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  phone?: string;
}

export async function updateMe(body: UpdateProfileRequest): Promise<User> {
  const { data } = await apiClient.patch<{ user: User }>("/auth/me", body);
  return data.user;
}
