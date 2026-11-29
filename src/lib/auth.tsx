import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type Role = "freelancer" | "client" | "admin";
type AuthState = { user: User | null; role: Role | null; ready: boolean; refresh: () => void };
const Ctx = createContext<AuthState>({ user: null, role: null, ready: false, refresh: () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [ready, setReady] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) =>
      setUser(session?.user ?? null),
    );
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      if (!data.session) setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setRole(null);
      return;
    }
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .then(({ data }) => {
        const roles = (data ?? []).map((r) => r.role as Role);
        setRole(
          roles.includes("admin")
            ? "admin"
            : roles.includes("client")
              ? "client"
              : (roles[0] ?? null),
        );
        setReady(true);
      })
      .catch(() => {
        setRole(null);
        setReady(true);
      });
  }, [user, tick]);

  return (
    <Ctx.Provider value={{ user, role, ready, refresh: () => setTick((n) => n + 1) }}>
      {children}
    </Ctx.Provider>
  );
}
export const useAuth = () => useContext(Ctx);
