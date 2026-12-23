/** Mono Ink design tokens shared by app screens and reusable components. */

import type { TextStyle } from "react-native";

import { useScheme } from "@/lib/appearance";

const light = {
  background: "#F4F4F5",
  surface: "#FFFFFF",
  surfaceMuted: "#E9E9EC",
  ink: "#18181B",
  /** Filled controls and the dock selection. */
  primary: "#18181B",
  onPrimary: "#FAFAFA",
  /** The one strong panel per screen. It stays dark in both themes, so `onInk*` sits on it. */
  panel: "#18181B",
  dock: "#FFFFFF",
  textSecondary: "#52525B",
  textTertiary: "#66666E",
  border: "#E4E4E7",
  controlBorder: "#85858E",
  onInk: "#FAFAFA",
  onInkSecondary: "#A9A9B2",
  /** Live data only (oxygen line, feed, day track): `accent` on cards, `accentOnInk` on the panel. */
  accent: "#18181B",
  accentOnInk: "#F4F4F5",
  onInkLine: "rgba(250, 250, 250, 0.16)",
  progressTrack: "#E4E4E7",
  // Status colours always travel with an icon and a word.
  good: "#17733F",
  goodSoft: "#E3F3E8",
  warn: "#945200",
  warnSoft: "#FCEFD6",
  danger: "#B42D26",
  dangerSoft: "#FBE7E5",
  disabledBackground: "#E4E4E7",
  disabledText: "#606068",
  inverseDisabledBackground: "#52525B",
  scrim: "rgba(24, 24, 27, 0.45)",
  rippleOnPrimary: "rgba(250, 250, 250, 0.16)",
  rippleOnSurface: "rgba(24, 24, 27, 0.1)",
};

const dark: typeof light = {
  background: "#09090B",
  surface: "#18181B",
  surfaceMuted: "#27272A",
  ink: "#F4F4F5",
  primary: "#F4F4F5",
  onPrimary: "#18181B",
  panel: "#27272A",
  dock: "#27272A",
  textSecondary: "#B4B4BD",
  textTertiary: "#A1A1AA",
  border: "#303035",
  controlBorder: "#7C7C87",
  onInk: "#FAFAFA",
  onInkSecondary: "#B4B4BD",
  accent: "#F4F4F5",
  accentOnInk: "#F4F4F5",
  onInkLine: "rgba(250, 250, 250, 0.16)",
  progressTrack: "#303035",
  good: "#5CD68D",
  goodSoft: "#12331F",
  warn: "#F2B24C",
  warnSoft: "#3A2A0C",
  danger: "#FF8A80",
  dangerSoft: "#40191A",
  disabledBackground: "#27272A",
  disabledText: "#94949E",
  inverseDisabledBackground: "#52525B",
  scrim: "rgba(0, 0, 0, 0.6)",
  rippleOnPrimary: "rgba(24, 24, 27, 0.16)",
  rippleOnSurface: "rgba(250, 250, 250, 0.1)",
};

export const InterFamilies = {
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
} as const;

const typography = (ink: typeof light) =>
  ({
    display: {
      fontFamily: InterFamilies.semibold,
      fontSize: 64,
      lineHeight: 68,
      letterSpacing: -2.5,
      fontVariant: ["tabular-nums"],
      color: ink.ink,
    },
    pageTitle: {
      fontFamily: InterFamilies.semibold,
      fontSize: 32,
      lineHeight: 38,
      letterSpacing: -0.9,
      color: ink.ink,
    },
    reading: {
      fontFamily: InterFamilies.semibold,
      fontSize: 32,
      lineHeight: 40,
      letterSpacing: -0.8,
      fontVariant: ["tabular-nums"],
      color: ink.ink,
    },
    title: {
      fontFamily: InterFamilies.semibold,
      fontSize: 20,
      lineHeight: 28,
      fontVariant: ["tabular-nums"],
      color: ink.ink,
    },
    cardTitle: {
      fontFamily: InterFamilies.semibold,
      fontSize: 16,
      lineHeight: 24,
      color: ink.ink,
    },
    listTitle: {
      fontFamily: InterFamilies.medium,
      fontSize: 16,
      lineHeight: 24,
      color: ink.ink,
    },
    activityTitle: {
      fontFamily: InterFamilies.medium,
      fontSize: 15,
      lineHeight: 22,
      color: ink.ink,
    },
    activityMetadata: {
      fontFamily: InterFamilies.medium,
      fontSize: 13,
      lineHeight: 18,
      fontVariant: ["tabular-nums"],
      color: ink.textSecondary,
    },
    body: {
      fontFamily: InterFamilies.regular,
      fontSize: 16,
      lineHeight: 24,
      color: ink.ink,
    },
    unit: {
      fontFamily: InterFamilies.medium,
      fontSize: 16,
      lineHeight: 24,
      color: ink.textSecondary,
    },
    button: {
      fontFamily: InterFamilies.semibold,
      fontSize: 15,
      lineHeight: 20,
    },
    label: {
      fontFamily: InterFamilies.medium,
      fontSize: 14,
      lineHeight: 20,
      color: ink.ink,
    },
    supporting: {
      fontFamily: InterFamilies.regular,
      fontSize: 14,
      lineHeight: 20,
      color: ink.textSecondary,
    },
    metadata: {
      fontFamily: InterFamilies.medium,
      fontSize: 12,
      lineHeight: 16,
      fontVariant: ["tabular-nums"],
      color: ink.textTertiary,
    },
    overline: {
      fontFamily: InterFamilies.semibold,
      fontSize: 12,
      lineHeight: 16,
      letterSpacing: 0.8,
      textTransform: "uppercase",
      color: ink.textTertiary,
    },
    pill: {
      fontFamily: InterFamilies.semibold,
      fontSize: 12,
      lineHeight: 16,
      color: ink.ink,
    },
  }) satisfies Record<string, TextStyle>;

export const themes = {
  light: { dark: false, Colors: light, Typography: typography(light) },
  dark: { dark: true, Colors: dark, Typography: typography(dark) },
};
type Theme = (typeof themes)["light"];

export function useTheme(): Theme {
  return themes[useScheme()];
}

/** Styles that hold colours: made once per theme, then read through the returned hook. */
export function themed<T>(make: (theme: Theme) => T) {
  const made = { light: make(themes.light), dark: make(themes.dark) };
  return function useThemed() {
    return made[useScheme()];
  };
}

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
  page: 20,
  cardGap: 12,
  card: 16,
} as const;

export const Radii = {
  card: 24,
  control: 16,
  segment: 12,
  pill: 999,
  bottomSheetTop: 32,
} as const;

export const ControlSize = {
  minimumTarget: 48,
  activityIconWell: 32,
  compact: 40,
  iconWell: 40,
  pill: 28,
} as const;

export const IconSize = { nav: 24, default: 20, small: 16 } as const;

export const MaxContentWidth = 760;
