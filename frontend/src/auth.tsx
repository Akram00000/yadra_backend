import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api, tokenStore, type User } from "./api";

interface AuthState {
  user: User | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: { name: string; email: string; password: string; city?: string }) => Promise<User>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    if (tokenStore.get() && tokenStore.kind() === "user") {
      try {
        const r = await api<{ user: User }>("/auth/me");
        setUser(r.user);
        return;
      } catch {
        tokenStore.set(null);
      }
    }
    setUser(null);
    if (!tokenStore.get()) {
      // Anonymous visitors get a guest token so company visits feed the suggestions.
      try {
        const g = await api<{ token: string }>("/auth/guest", { method: "POST" });
        tokenStore.set(g.token, "guest");
      } catch { /* offline */ }
    }
  }, []);

  useEffect(() => { refresh().finally(() => setReady(true)); }, [refresh]);

  const login = async (email: string, password: string) => {
    const r = await api<{ token: string; user: User }>("/auth/login", { body: { email, password } });
    tokenStore.set(r.token, "user");
    setUser(r.user);
    return r.user;
  };
  const register = async (data: { name: string; email: string; password: string; city?: string }) => {
    const r = await api<{ token: string; user: User }>("/auth/register", { body: data });
    tokenStore.set(r.token, "user");
    setUser(r.user);
    return r.user;
  };
  const logout = async () => {
    try { await api("/auth/logout", { method: "POST" }); } catch { /* token already invalid */ }
    tokenStore.set(null);
    setUser(null);
    await refresh();
  };

  return <Ctx.Provider value={{ user, ready, login, register, logout, refresh }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth outside AuthProvider");
  return ctx;
}
