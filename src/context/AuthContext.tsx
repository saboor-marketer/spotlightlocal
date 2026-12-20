"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useRouter } from "next/navigation";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarUrl: string | null;
  clientProfile: Record<string, unknown> | null;
  creatorProfile: Record<string, unknown> | null;
  wallet: Record<string, unknown> | null;
};

type AuthContextValue = {
  user: AuthUser | null;
  refresh: () => void;
};

const AuthContext = createContext<AuthContextValue>({ user: null, refresh: () => {} });

export function AuthProvider({
  user,
  children,
}: {
  user: AuthUser | null;
  children: ReactNode;
}) {
  const router = useRouter();
  const value = useMemo(
    () => ({ user, refresh: () => router.refresh() }),
    [user, router]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

export function useUser() {
  return useAuth().user;
}