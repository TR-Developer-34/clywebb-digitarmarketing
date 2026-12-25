import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { getMyTier, setUserTier } from "@/lib/tier.functions";
import { permittedTheme } from "@/lib/theme-access";
import { supabase } from "@/integrations/supabase/client";

export type Tier = "free" | "pro" | "proPlus";
export type Theme = "white" | "navy" | "mars" | "ocean" | "space" | "aurora";

const THEME_KEY = "clywebb.theme.v1";



export const defaultThemeForTier = (t: Tier): Theme =>
  t === "free" ? "navy" : t === "pro" ? "mars" : "space";

/** Kotalar — abonelik paketlerinin somut sınırları */
export const TIER_QUOTAS: Record<
  Tier,
  {
    /** Aylık işletme tarama/analiz hakkı */
    monthlyScans: number | "unlimited";
    /** Radar yarıçapı (metre) */
    radarRadiusM: number;
    /** Serbest gezinme (discover) ayda görüntüleyebileceği işletme */
    discoverMonthlyViews: number;
    /** Serbest gezinmeye erişim var mı */
    discoverAllowed: boolean;
  }
> = {
  free: {
    monthlyScans: 10,
    radarRadiusM: 250,
    discoverMonthlyViews: 0,
    discoverAllowed: false,
  },
  pro: {
    monthlyScans: 50,
    radarRadiusM: 1000,
    discoverMonthlyViews: 8,
    discoverAllowed: true,
  },

  proPlus: {
    monthlyScans: 200,
    radarRadiusM: 2000,
    discoverMonthlyViews: 12,
    discoverAllowed: true,
  },
};

type Ctx = {
  tier: Tier;
  theme: Theme;
  tierLoading: boolean;
  /** Paket değişimi sunucuda doğrulanır; yalnızca moderatör/admin yapabilir. */
  setTier: (t: Tier, targetUserId?: string) => Promise<{ ok: boolean; error?: string }>;
  refreshTier: () => Promise<void>;
  setTheme: (t: Theme) => void;
  saveTheme: () => void;
};

const TierContext = createContext<Ctx | null>(null);

function readTheme(fallback: Theme): Theme {
  if (typeof window === "undefined") return fallback;
  try {
    const v = localStorage.getItem(THEME_KEY);
    if (["white", "navy", "mars", "ocean", "space", "aurora"].includes(v ?? "")) return v as Theme;
  } catch {}
  return fallback;
}

export function TierProvider({ children }: { children: ReactNode }) {
  const [tier, setTierState] = useState<Tier>("free");
  const [theme, setThemeState] = useState<Theme>("navy");
  const [tierLoading, setTierLoading] = useState(true);

  const refreshTier = useCallback(async () => {
    try {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        setTierState("free");
        setThemeState(permittedTheme("free", readTheme("navy")));
        return;
      }
      const res = await getMyTier();
      setTierState(res.tier);
      setThemeState(permittedTheme(res.tier, readTheme(defaultThemeForTier(res.tier))));
    } catch {
      setTierState("free");
      setThemeState(permittedTheme("free", readTheme("navy")));
    } finally {
      setTierLoading(false);
    }
  }, []);

  useEffect(() => {
    setThemeState(permittedTheme("free", readTheme("navy")));
    try { document.documentElement.classList.toggle("compact", localStorage.getItem("clywebb.app.compact") === "1"); } catch {}
    void refreshTier();
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        void refreshTier();
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [refreshTier]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.classList.remove("theme-white", "theme-navy", "theme-mars", "theme-ocean", "theme-space", "theme-aurora");
    root.classList.add(`theme-${theme}`);
  }, [theme]);

  const setTier = useCallback(
    async (t: Tier, targetUserId?: string) => {
      try {
        const { data } = await supabase.auth.getUser();
        const uid = targetUserId ?? data.user?.id;
        if (!uid) return { ok: false, error: "Oturum bulunamadı." };
        await setUserTier({ data: { userId: uid, tier: t } });
        if (!targetUserId || targetUserId === data.user?.id) {
          setTierState(t);
          const nextTheme = defaultThemeForTier(t);
          setThemeState(nextTheme);
          try { localStorage.setItem(THEME_KEY, nextTheme); } catch {}
        }
        return { ok: true };
      } catch (e) {
        return { ok: false, error: e instanceof Error ? e.message : "Bu işlem için yetkiniz yok." };
      }
    },
    [],
  );

  const setTheme = (t: Theme) => setThemeState(permittedTheme(tier, t));
  const saveTheme = () => {
    try { localStorage.setItem(THEME_KEY, permittedTheme(tier, theme)); } catch {}
  };

  return (
    <TierContext.Provider value={{ tier, theme, tierLoading, setTier, refreshTier, setTheme, saveTheme }}>
      {children}
    </TierContext.Provider>
  );
}

export function useTier() {
  const ctx = useContext(TierContext);
  if (!ctx) throw new Error("useTier must be used within TierProvider");
  return ctx;
}

export function tierLabel(t: Tier): string {
  return t === "free" ? "Free" : t === "pro" ? "Pro" : "Pro Plus";
}

