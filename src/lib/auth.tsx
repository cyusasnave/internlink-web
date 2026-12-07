"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, getToken, setToken, setUnauthorizedHandler } from "./api";
import { useI18n } from "./i18n";
import type { Account, AuthResponse, Role } from "./types";

interface Auth {
  user: Account | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<Account>;
  registerStudent: (data: { fullName: string; email: string; password: string; studentNumber: string }) => Promise<Account>;
  registerCompany: (data: { fullName: string; email: string; password: string; companyName: string }) => Promise<Account>;
  logout: () => void;
  refresh: () => Promise<void>;
  setUser: (u: Account) => void;
}

const AuthContext = createContext<Auth | null>(null);

export function homePath(role: Role) {
  switch (role) {
    case "STUDENT":
      return "/student";
    case "COMPANY":
      return "/company";
    default:
      return "/manage";
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const { locale, setLocale } = useI18n();

  const adopt = useCallback(
    (u: Account) => {
      setUserState(u);
      if (u.locale === "en" || u.locale === "fr") setLocale(u.locale);
    },
    [setLocale],
  );

  const logout = useCallback(() => {
    setToken(null);
    setUserState(null);
  }, []);

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setUserState(null);
      return;
    }
    try {
      adopt(await api.get<Account>("/api/account"));
    } catch {
      logout();
    }
  }, [adopt, logout]);

  useEffect(() => {
    setUnauthorizedHandler(() => logout());
    refresh().finally(() => setLoading(false));
    return () => setUnauthorizedHandler(null);
  }, [refresh, logout]);

  const session = useCallback(
    (res: AuthResponse) => {
      setToken(res.token);
      adopt(res.user);
      return res.user;
    },
    [adopt],
  );

  const login = useCallback(
    async (email: string, password: string) => session(await api.post<AuthResponse>("/api/auth/login", { email, password })),
    [session],
  );

  const registerStudent = useCallback<Auth["registerStudent"]>(
    async (data) => session(await api.post<AuthResponse>("/api/auth/register/student", { ...data, locale })),
    [session, locale],
  );

  const registerCompany = useCallback<Auth["registerCompany"]>(
    async (data) => session(await api.post<AuthResponse>("/api/auth/register/company", { ...data, locale })),
    [session, locale],
  );

  const value = useMemo(
    () => ({ user, loading, login, registerStudent, registerCompany, logout, refresh, setUser: setUserState }),
    [user, loading, login, registerStudent, registerCompany, logout, refresh],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
