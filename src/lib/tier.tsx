import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Tier = "free" | "pro" | "proPlus";
export type Theme = "white" | "navy" | "space";

const TIER_KEY = "clyapp.tier.v1";
const THEME_KEY = "clyapp.theme.v1";

export const defaultThemeForTier = (t: Tier): Theme =>
  t === "free" ? "white" : t === "pro" ? "navy" : "space";

type Ctx = {
  tier: Tier;
  theme: Theme;
  setTier: (t: Tier) => void;
  setTheme: (t: Theme) => void;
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

export function TierProvider({ children }: { children: ReactNode }) {
  const [tier, setTierState] = useState<Tier>("free");
  const [theme, setThemeState] = useState<Theme>("white");

  // Hydrate from storage on mount
  useEffect(() => {
    const t = readTier();
    const th = readTheme(defaultThemeForTier(t));
    setTierState(t);
    setThemeState(th);
  }, []);

  // Apply theme class on <html>
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.classList.remove("theme-white", "theme-navy", "theme-space");
    root.classList.add(`theme-${theme}`);
  }, [theme]);

  const setTier = (t: Tier) => {
    setTierState(t);
    try {
      localStorage.setItem(TIER_KEY, t);
    } catch {}
    // Auto-switch theme to tier default when user upgrades/downgrades
    const nextTheme = defaultThemeForTier(t);
    setThemeState(nextTheme);
    try {
      localStorage.setItem(THEME_KEY, nextTheme);
    } catch {}
  };

  const setTheme = (t: Theme) => setThemeState(t);
  const saveTheme = () => {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {}
  };

  return (
    <TierContext.Provider value={{ tier, theme, setTier, setTheme, saveTheme }}>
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
