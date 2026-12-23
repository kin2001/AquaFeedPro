/** Mono Ink design tokens shared by app screens and reusable components. */

import type { TextStyle } from "react-native";

const ink = {
  background: "#F4F4F5",
  surface: "#FFFFFF",
  surfaceMuted: "#E9E9EC",
  ink: "#18181B",
  /** The logo's black: filled controls, the dock selection and the one black panel per screen. */
  primary: "#18181B",
  text: "#18181B",
  textSecondary: "#52525B",
  textTertiary: "#66666E",
  border: "#E4E4E7",
  controlBorder: "#85858E",
  onInk: "#FAFAFA",
  onInkSecondary: "#A9A9B2",
  /** Live data only (oxygen line, feed, day track): `accent` on light, `accentOnInk` on black. */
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
  rippleOnInk: "rgba(250, 250, 250, 0.16)",
  rippleOnSurface: "rgba(24, 24, 27, 0.1)",
} as const;

// DESIGN.md defines one Mono Ink palette; a dark palette needs separate approval.
export const Colors = { light: ink } as const;

export const InterFamilies = {
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
} as const;

export const Typography = {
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
} satisfies Record<string, TextStyle>;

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
