import type { Tier } from "./tier";

export function nextUpgrade(tier: Tier, isStaff: boolean): "pro" | "pro-plus" | null {
  if (isStaff || tier === "proPlus") return null;
  return tier === "free" ? "pro" : "pro-plus";
}