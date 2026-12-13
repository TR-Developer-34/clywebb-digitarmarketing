export type PackageTier = "free" | "pro" | "proPlus";
export type PackageTheme = "white" | "navy" | "mars" | "ocean" | "space" | "aurora";

export function canUseTheme(tier: PackageTier, theme: PackageTheme): boolean {
  if (theme === "white" || theme === "navy") return true;
  if (theme === "mars" || theme === "ocean") return tier !== "free";
  return tier === "proPlus";
}

export function permittedTheme(tier: PackageTier, theme: PackageTheme): PackageTheme {
  if (canUseTheme(tier, theme)) return theme;
  return tier === "free" ? "navy" : tier === "pro" ? "mars" : "space";
}
