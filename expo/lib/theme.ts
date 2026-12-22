import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
// Fikir: cebinizdeki sınıf defteri — açın, işaretleyin, kapanın. Kapak yeşili, beyaz sayfa; hareket: işaretlemek.
// `cover` üst bandın zemini, durum renkleri defterdeki kalemler: yeşil Var, kırmızı Yok, amber Geç, mavi İzinli.
export const palette = {
  light: {
    background: "#ffffff",
    foreground: "#10231e",
    card: "#f3f6f5",
    cardForeground: "#10231e",
    primary: "#12705d",
    primaryForeground: "#ffffff",
    secondary: "#eaf0ee",
    secondaryForeground: "#10231e",
    muted: "#eaf0ee",
    mutedForeground: "#55645f",
    destructive: "#c0392b",
    destructiveForeground: "#ffffff",
    border: "#e1e7e5",
    input: "#eef2f1",
    cover: "#12705d",
    coverForeground: "#ffffff",
    coverMuted: "#cfe6df",
    present: "#12705d",
    absent: "#c0392b",
    late: "#a05f00",
    excused: "#3d5a80",
    statusForeground: "#ffffff",
  },
  dark: {
    background: "#0c1513",
    foreground: "#eef5f2",
    card: "#15211e",
    cardForeground: "#eef5f2",
    primary: "#4fc3a8",
    primaryForeground: "#06231c",
    secondary: "#1d2b27",
    secondaryForeground: "#eef5f2",
    muted: "#1d2b27",
    mutedForeground: "#9db0aa",
    destructive: "#ff8a7a",
    destructiveForeground: "#2a0500",
    border: "#26352f",
    input: "#1d2b27",
    cover: "#123a32",
    coverForeground: "#ffffff",
    coverMuted: "#b5d3ca",
    present: "#4fc3a8",
    absent: "#ff8a7a",
    late: "#f0b34e",
    excused: "#9dbbe0",
    statusForeground: "#0c1513",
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
