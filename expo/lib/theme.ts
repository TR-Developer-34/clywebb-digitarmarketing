import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f7f8fb",
    foreground: "#0b1730",
    card: "#ffffff",
    cardForeground: "#0b1730",
    primary: "#b45309",
    primaryForeground: "#ffffff",
    secondary: "#e8ebf2",
    secondaryForeground: "#0b1730",
    muted: "#e8ebf2",
    mutedForeground: "#54607a",
    destructive: "#be121e",
    destructiveForeground: "#ffffff",
    border: "#dde1ea",
    input: "#e8ebf2",
  },
  dark: {
    background: "#0a142b",
    foreground: "#f0f4fc",
    card: "#132244",
    cardForeground: "#f0f4fc",
    primary: "#f59e0b",
    primaryForeground: "#1a1205",
    secondary: "#1c2e56",
    secondaryForeground: "#f0f4fc",
    muted: "#1c2e56",
    mutedForeground: "#a0aecc",
    destructive: "#ff6358",
    destructiveForeground: "#1a0806",
    border: "#263862",
    input: "#1c2e56",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
