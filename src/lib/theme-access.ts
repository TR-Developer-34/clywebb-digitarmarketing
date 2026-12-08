export type PackageTier = 'free' | 'pro' | 'proPlus';
export type PackageTheme = 'white' | 'navy' | 'mars' | 'space';
export function canUseTheme(tier: PackageTier, theme: PackageTheme): boolean {
  return theme === 'white' || theme === 'navy' || (theme === 'mars' && tier !== 'free') || (theme === 'space' && tier === 'proPlus');
}
export function permittedTheme(tier: PackageTier, theme: PackageTheme): PackageTheme {
  return canUseTheme(tier, theme) ? theme : tier === 'free' ? 'white' : tier === 'pro' ? 'mars' : 'space';
}
