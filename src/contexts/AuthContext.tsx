"use client";

import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { isDeviceTrusted, trustDevice } from "@/features/auth/api/trustedDevices";

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export type LoginResult = "ok" | "mfa" | "error";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  verifyMfa: (code: string, trustThisDevice: boolean) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user,        setUser]        = useState<User | null>(null);
  const [isLoading,   setIsLoading]   = useState(true);
  const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);
  const [mfaUserId,   setMfaUserId]   = useState<string | null>(null);
  const router = useRouter();

  // Stable — supabase and state setters never change
  const loadUserProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", userId)
      .single();

    if (data && !error) {
      setUser({ id: data.id, name: data.name, email: data.email, avatar: data.avatar || undefined });
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) loadUserProfile(session.user.id);
      else setIsLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) loadUserProfile(session.user.id);
      else { setUser(null); setIsLoading(false); }
    });

    return () => subscription.unsubscribe();
  }, [loadUserProfile]);

  const login = useCallback(async (email: string, password: string): Promise<LoginResult> => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) { setIsLoading(false); return "error"; }

      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
        const { data: factors } = await supabase.auth.mfa.listFactors();
        const totp = factors?.totp?.find(f => f.status === "verified");

        if (totp) {
          const trusted = await isDeviceTrusted(data.user.id);
          if (trusted) {
            await loadUserProfile(data.user.id);
            return "ok";
          }
          setMfaFactorId(totp.id);
          setMfaUserId(data.user.id);
          setIsLoading(false);
          return "mfa";
        }
      }

      await loadUserProfile(data.user.id);
      return "ok";
    } catch {
      setIsLoading(false);
      return "error";
    }
  }, [loadUserProfile]);

  const verifyMfa = useCallback(async (code: string, trustThisDevice: boolean): Promise<boolean> => {
    if (!mfaFactorId || !mfaUserId) return false;
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId: mfaFactorId,
        code,
      });
      if (error) { setIsLoading(false); return false; }

      if (trustThisDevice) await trustDevice(mfaUserId);

      setMfaFactorId(null);
      await loadUserProfile(mfaUserId);
      setMfaUserId(null);
      return true;
    } catch {
      setIsLoading(false);
      return false;
    }
  }, [mfaFactorId, mfaUserId, loadUserProfile]);

  const register = useCallback(async (name: string, email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name } },
      });
      if (authError || !authData.user) { setIsLoading(false); return false; }

      await new Promise(r => setTimeout(r, 1000));
      await loadUserProfile(authData.user.id);
      return true;
    } catch {
      setIsLoading(false);
      return false;
    }
  }, [loadUserProfile]);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    router.push("/login");
  }, [router]);

  const value = useMemo(
    () => ({ user, isAuthenticated: !!user, isLoading, login, verifyMfa, register, logout }),
    [user, isLoading, login, verifyMfa, register, logout],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}

