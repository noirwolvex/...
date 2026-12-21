export const colors = {
  ink: "#F2D477",
  inkSoft: "#DCC27A",
  canvas: "#030205",
  paper: "#100A10",
  line: "rgba(242,212,119,0.18)",
  muted: "#B99A61",
  red: "#831B42",
  redDeep: "#430B22",
  babyBlue: "#FFFFFF",
  babyBlueDeep: "#FFFFFF",
  gold: "#C99D3E",
  goldSoft: "#F8E8B4",
  success: "#D7B65F",
  danger: "#F2D477",
  night: "#030205",
  nightSoft: "#0D080D"
} as const;

/**
 * WOLVEX SOCIAL design system
 * Deep black canvas, legible gold typography, restrained maroon emphasis,
 * and white-only geometric details.
 */
export const luxury = {
  background: "#030205",
  backgroundRaised: "#08060A",
  surface: "#100A10",
  surfaceRaised: "#181018",
  white: "#F2D477",
  whiteSoft: "#DCC27A",
  body: "#C7AE72",
  muted: "#B99A61",
  mutedDim: "#927842",
  gold: "#C99D3E",
  goldBright: "#F2D477",
  goldPale: "#F8E8B4",
  goldDeep: "#76551F",
  maroon: "#831B42",
  maroonDeep: "#430B22",
  pureWhite: "#FFFFFF",
  border: "rgba(242,212,119,0.22)",
  borderSoft: "rgba(242,212,119,0.14)",
  glass: "rgba(255,255,255,0.025)",
  glassStrong: "rgba(255,255,255,0.055)",
  danger: "#F2D477",
  dangerSurface: "rgba(131,27,66,0.22)",
  success: "#D7B65F"
} as const;

export const fontFamilies = {
  arabic: "IBMPlexArabicRegular",
  arabicMedium: "IBMPlexArabicMedium",
  arabicSemiBold: "IBMPlexArabicSemiBold",
  arabicBold: "IBMPlexArabicBold",
  latin: "ManropeRegular",
  latinMedium: "ManropeMedium",
  latinSemiBold: "ManropeSemiBold",
  latinBold: "ManropeBold",
  latinExtraBold: "ManropeExtraBold"
} as const;

/** Shared spacing rhythm: 4-point base unit. */
export const spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64
} as const;

/** Consistent type hierarchy for Arabic-first and Latin UI copy. */
export const typeScale = {
  display: 46,
  heading: 34,
  title: 26,
  body: 15,
  bodySmall: 13,
  label: 12,
  caption: 11,
  micro: 10
} as const;

export const radii = {
  small: 10,
  medium: 14,
  large: 20,
  xlarge: 26,
  pill: 999
} as const;
