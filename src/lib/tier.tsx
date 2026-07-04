import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Tier = "free" | "pro" | "proPlus";
export type Theme = "white" | "navy" | "space";

const TIER_KEY = "clyapp.tier.v1";
const THEME_KEY = "clyapp.theme.v1";
const BETA_KEY = "clyapp.beta.v1";

export const defaultThemeForTier = (t: Tier): Theme =>
  t === "free" ? "white" : t === "pro" ? "navy" : "space";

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
    radarRadiusM: 1000,
    discoverMonthlyViews: 0,
    discoverAllowed: false,
  },
  pro: {
    monthlyScans: 200,
    radarRadiusM: 5000,
    discoverMonthlyViews: 8,
    discoverAllowed: true,
  },
  proPlus: {
    monthlyScans: 400,
    radarRadiusM: 8000,
    discoverMonthlyViews: 12,
    discoverAllowed: true,
  },
};

type Ctx = {
  tier: Tier;
  theme: Theme;
  isBeta: boolean;
  setTier: (t: Tier) => void;
  setTheme: (t: Theme) => void;
  setBeta: (b: boolean) => void;
  saveTheme: () => void;
};

const TierContext = createContext<Ctx | null>(null);

function readTier(): Tier {
  if (typeof window === "undefined") return "free";
  try {
    const v = localStorage.getItem(TIER_KEY);
    if (v === "free" || v === "pro" || v === "proPlus") return v;
  } catch {}
  return "free";
}
function readTheme(fallback: Theme): Theme {
  if (typeof window === "undefined") return fallback;
  try {
    const v = localStorage.getItem(THEME_KEY);
    if (v === "white" || v === "navy" || v === "space") return v;
  } catch {}
  return fallback;
}
function readBeta(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(BETA_KEY) === "1";
  } catch {
    return false;
  }
}

export function TierProvider({ children }: { children: ReactNode }) {
  const [tier, setTierState] = useState<Tier>("free");
  const [theme, setThemeState] = useState<Theme>("white");
  const [isBeta, setIsBetaState] = useState(false);

  useEffect(() => {
    const t = readTier();
    const th = readTheme(defaultThemeForTier(t));
    setTierState(t);
    setThemeState(th);
    setIsBetaState(readBeta());
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.classList.remove("theme-white", "theme-navy", "theme-space");
    root.classList.add(`theme-${theme}`);
  }, [theme]);

  const setTier = (t: Tier) => {
    setTierState(t);
    try { localStorage.setItem(TIER_KEY, t); } catch {}
    const nextTheme = defaultThemeForTier(t);
    setThemeState(nextTheme);
    try { localStorage.setItem(THEME_KEY, nextTheme); } catch {}
  };

  const setTheme = (t: Theme) => setThemeState(t);
  const saveTheme = () => {
    try { localStorage.setItem(THEME_KEY, theme); } catch {}
  };
  const setBeta = (b: boolean) => {
    setIsBetaState(b);
    try { localStorage.setItem(BETA_KEY, b ? "1" : "0"); } catch {}
  };

  return (
    <TierContext.Provider value={{ tier, theme, isBeta, setTier, setTheme, setBeta, saveTheme }}>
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

/** Discover aylık kullanım sayacı — takvim ayına göre localStorage'da tutulur */
export function useDiscoverUsage() {
  const monthKey = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  };
  const storageKey = `clyapp.discover.usage.${monthKey()}`;
  const read = (): number => {
    if (typeof window === "undefined") return 0;
    try {
      return Number(localStorage.getItem(storageKey) ?? "0") || 0;
    } catch { return 0; }
  };
  const bump = () => {
    if (typeof window === "undefined") return 0;
    const next = read() + 1;
    try { localStorage.setItem(storageKey, String(next)); } catch {}
    return next;
  };
  return { read, bump };
}
