import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import type { Profile } from "./types";

interface AuthValue {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  refreshProfile: () => Promise<Profile | null>;
  signOut: () => Promise<void>;
}
const AuthContext = createContext<AuthValue | null>(null);

/** Where a signed-in person should land. Reviewers get their own dashboard. */
export function homePathFor(p: Profile | null): string {
  if (!p) return "/feed";
  if (p.role === "faculty" || p.role === "evaluator") return "/evaluator-dashboard";
  if (p.role === "student" && !p.onboarded) return "/onboarding";
  return "/feed";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data } = supabase.auth.onAuthStateChange((_event, s) => { setSession(s); setReady(true); });
    return () => data.subscription.unsubscribe();
  }, []);

  const uid = session?.user.id ?? null;

  const load = useCallback(async (id: string) => {
    const { data } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
    const p = (data as Profile | null) ?? null;
    setProfile(p);
    setLoadedFor(id);
    return p;
  }, []);

  useEffect(() => {
    if (!uid) { setProfile(null); setLoadedFor(null); return; }
    void load(uid);
  }, [uid, load]);

  const refreshProfile = useCallback(async () => (uid ? load(uid) : null), [uid, load]);
  const signOut = useCallback(async () => { await supabase.auth.signOut(); }, []);

  const loading = !ready || (uid !== null && loadedFor !== uid);
  const value = useMemo(
    () => ({ session, profile, loading, refreshProfile, signOut }),
    [session, profile, loading, refreshProfile, signOut],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const v = useContext(AuthContext);
  if (!v) throw new Error("useAuth must be used inside AuthProvider");
  return v;
}
