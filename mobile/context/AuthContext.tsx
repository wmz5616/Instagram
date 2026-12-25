import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { apiFetch, clearStoredToken, getStoredToken, setStoredToken } from "@/lib/api";

export interface MobileUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  bio: string | null;
  avatarUrl: string;
  isVerified: boolean;
  isPrivate: boolean;
}

interface AuthContextValue {
  user: MobileUser | null;
  loading: boolean;
  refreshMe: () => Promise<void>;
  login: (identifier: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (payload: {
    email: string;
    code: string;
    fullName: string;
    username: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<MobileUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshMe = useCallback(async () => {
    const token = await getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    const { ok, data } = await apiFetch<{ user: MobileUser | null }>("/api/auth/me");
    if (ok && data.user) {
      setUser(data.user);
    } else {
      await clearStoredToken();
      setUser(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const login = async (identifier: string, password: string) => {
    const { ok, data } = await apiFetch<{ token?: string; user?: MobileUser; error?: string }>(
      "/api/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ identifier, password, locale: "zh-CN" }),
      }
    );
    if (!ok || !data.token || !data.user) {
      return { ok: false, error: data.error || "登录失败，请重试" };
    }
    await setStoredToken(data.token);
    setUser(data.user);
    return { ok: true };
  };

  const register = async (payload: {
    email: string;
    code: string;
    fullName: string;
    username: string;
    password: string;
  }) => {
    const { ok, data } = await apiFetch<{ token?: string; user?: MobileUser; error?: string }>(
      "/api/auth/register",
      {
        method: "POST",
        body: JSON.stringify({ ...payload, locale: "zh-CN" }),
      }
    );
    if (!ok || !data.token || !data.user) {
      return { ok: false, error: data.error || "注册失败，请重试" };
    }
    await setStoredToken(data.token);
    setUser(data.user);
    return { ok: true };
  };

  const logout = async () => {
    await apiFetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    await clearStoredToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, refreshMe, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
