import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { LoginRequest, RegisterRequest, Role, User } from "@/types";
import { authStorage } from "./authStorage";
import { decodeJwt } from "./jwt";
import {
  fetchMe,
  login as loginReq,
  register as registerReq,
  updateMe,
  type UpdateProfileRequest,
} from "@/api/auth";

interface AuthContextValue {
  user: User | null;
  role: Role | null;
  isAuthenticated: boolean;
  initializing: boolean;
  login: (body: LoginRequest) => Promise<User>;
  register: (body: RegisterRequest) => Promise<User>;
  updateProfile: (body: UpdateProfileRequest) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(true);

  // Restore session on load: prefer /auth/me, fall back to decoding the token.
  useEffect(() => {
    const token = authStorage.getToken();
    if (!token) {
      setInitializing(false);
      return;
    }
    fetchMe()
      .then(setUser)
      .catch(() => {
        // Token was rejected (expired / blocked) and already cleared by the axios interceptor.
        if (!authStorage.getToken()) return;
        const claims = decodeJwt(token);
        if (claims) {
          setUser({
            id: 0,
            email: claims.sub,
            role: claims.role,
            firstName: "",
            lastName: "",
            phone: "",
            isActive: true,
          });
        } else {
          authStorage.clear();
        }
      })
      .finally(() => setInitializing(false));
  }, []);

  const login = useCallback(async (body: LoginRequest) => {
    const res = await loginReq(body);
    authStorage.setToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (body: RegisterRequest) => {
    const res = await registerReq(body);
    authStorage.setToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const updateProfile = useCallback(async (body: UpdateProfileRequest) => {
    const updated = await updateMe(body);
    setUser(updated);
    return updated;
  }, []);

  const logout = useCallback(() => {
    authStorage.clear();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      role: user?.role ?? null,
      isAuthenticated: !!user,
      initializing,
      login,
      register,
      updateProfile,
      logout,
    }),
    [user, initializing, login, register, updateProfile, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
