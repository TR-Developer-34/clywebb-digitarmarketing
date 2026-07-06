import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

/**
 * Records the current sign-in / sign-up event with the visitor's IP and
 * approximate city/country for security auditing. Free service ipapi.co
 * is used; failure here MUST NOT block authentication.
 */
async function recordAccessLog(userId: string, action: "sign_in" | "sign_up") {
  if (typeof window === "undefined") return;
  let geo: {
    ip?: string; country?: string; region?: string; city?: string;
    latitude?: number; longitude?: number;
  } = {};
  try {
    const r = await fetch("https://ipapi.co/json/", { cache: "no-store" });
    if (r.ok) {
      const j = await r.json();
      geo = {
        ip: j.ip,
        country: j.country_name,
        region: j.region,
        city: j.city,
        latitude: typeof j.latitude === "number" ? j.latitude : undefined,
        longitude: typeof j.longitude === "number" ? j.longitude : undefined,
      };
    }
  } catch {
    // ignore — log row still gets inserted with user_agent only
  }
  try {
    await supabase.from("access_logs").insert({
      user_id: userId,
      action,
      ip_address: geo.ip ?? null,
      country: geo.country ?? null,
      region: geo.region ?? null,
      city: geo.city ?? null,
      latitude: geo.latitude ?? null,
      longitude: geo.longitude ?? null,
      user_agent: navigator.userAgent,
    });
  } catch {
    // never throw from logging
  }
}

export type AppRole = "admin" | "moderator" | "user" | "beta";

type Profile = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  company: string | null;
  phone: string | null;
  city: string | null;
  website: string | null;
  bio: string | null;
};

type Ctx = {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  roles: AppRole[];
  isModerator: boolean;
  isBeta: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (patch: Partial<Profile>) => Promise<{ error: string | null }>;
  requestBetaRole: () => Promise<{ error: string | null }>;
  revokeBetaRole: () => Promise<{ error: string | null }>;
  grantRole: (targetUserId: string, role: AppRole) => Promise<{ error: string | null }>;
  revokeRole: (targetUserId: string, role: AppRole) => Promise<{ error: string | null }>;
};

const AuthContext = createContext<Ctx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProfileAndRoles = async (uid: string) => {
    const [{ data: p }, { data: r }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", uid).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", uid),
    ]);
    setProfile((p as Profile) ?? null);
    setRoles(((r ?? []) as { role: AppRole }[]).map((x) => x.role));
  };

  useEffect(() => {
    let cancelled = false;
    let lastUid: string | null = null;

    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (cancelled) return;
      if (event === "TOKEN_REFRESHED") return;

      setSession(s);
      setUser(s?.user ?? null);
      setLoading(false);

      const uid = s?.user?.id ?? null;
      if (uid && uid !== lastUid) {
        lastUid = uid;
        setTimeout(() => {
          if (!cancelled) loadProfileAndRoles(uid);
        }, 0);
        // Log every authenticated arrival (covers Google OAuth + email link).
        if (event === "SIGNED_IN") {
          setTimeout(() => void recordAccessLog(uid, "sign_in"), 0);
        }
      } else if (!uid) {
        lastUid = null;
        setProfile(null);
        setRoles([]);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      if (cancelled) return;
      setSession(data.session);
      setUser(data.session?.user ?? null);
      const uid = data.session?.user?.id ?? null;
      if (uid && uid !== lastUid) {
        lastUid = uid;
        loadProfileAndRoles(uid);
      }
      setLoading(false);
    }).catch(() => {
      if (!cancelled) setLoading(false);
    });

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  const signIn: Ctx["signIn"] = async (email, password) => {
    // SIGNED_IN listener records the access log automatically.
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  };

  const signUp: Ctx["signUp"] = async (email, password, fullName) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: typeof window !== "undefined" ? window.location.origin : undefined,
        data: { full_name: fullName },
      },
    });
    if (!error && data.user) void recordAccessLog(data.user.id, "sign_up");
    return { error: error?.message ?? null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const refreshProfile = async () => {
    if (user) await loadProfileAndRoles(user.id);
  };

  const updateProfile: Ctx["updateProfile"] = async (patch) => {
    if (!user) return { error: "Not authenticated" };
    const { error } = await supabase
      .from("profiles")
      .update(patch as never)
      .eq("id", user.id);
    if (!error) await refreshProfile();
    return { error: error?.message ?? null };
  };

  const requestBetaRole = async () => {
    if (!user) return { error: "Not authenticated" };
    const { error } = await supabase.rpc("request_beta_role" as never);
    if (!error) await refreshProfile();
    return { error: error?.message ?? null };
  };

  const revokeBetaRole = async () => {
    if (!user) return { error: "Not authenticated" };
    const { error } = await supabase.rpc("revoke_beta_role" as never);
    if (!error) await refreshProfile();
    return { error: error?.message ?? null };
  };

  const grantRole: Ctx["grantRole"] = async (targetUserId, role) => {
    if (!user) return { error: "Not authenticated" };
    const { error } = await supabase.rpc("grant_role" as never, { _target: targetUserId, _role: role } as never);
    return { error: error?.message ?? null };
  };

  const revokeRole: Ctx["revokeRole"] = async (targetUserId, role) => {
    if (!user) return { error: "Not authenticated" };
    const { error } = await supabase.rpc("revoke_role" as never, { _target: targetUserId, _role: role } as never);
    return { error: error?.message ?? null };
  };

  const value: Ctx = {
    user,
    session,
    profile,
    roles,
    isModerator: roles.includes("moderator") || roles.includes("admin"),
    isBeta: roles.includes("beta") || roles.includes("admin"),
    loading,
    signIn,
    signUp,
    signOut,
    refreshProfile,
    updateProfile,
    requestBetaRole,
    revokeBetaRole,
    grantRole,
    revokeRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
