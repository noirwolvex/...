export const colors = {
  ink: "#030205",
  inkSoft: "#130B10",
  canvas: "#050306",
  paper: "#100A10",
  line: "#35202A",
  muted: "#A88D59",
  red: "#831B42",
  redDeep: "#4D0B25",
  babyBlue: "#FFFFFF",
  babyBlueDeep: "#D9D9D9",
  gold: "#C99D3E",
  goldSoft: "#F0D991",
  success: "#D7B65F",
  danger: "#A52D51",
  night: "#030205",
  nightSoft: "#0D080D"
} as const;

/**
 * WOLVEX identity:
 * deep black, expressive metallic gold, white geometry and restrained maroon motion.
 * Gold leads the typography; maroon and white are reserved for contrast and movement.
 */
export const luxury = {
  background: "#030205",
  backgroundRaised: "#08060A",
  surface: "#100A10",
  surfaceRaised: "#181018",
  white: "#E8C86E",
  whiteSoft: "#CDB05F",
  muted: "#A98F5B",
  mutedDim: "#76613A",
  gold: "#C99D3E",
  goldBright: "#F2D477",
  goldPale: "#F8E8B4",
  goldDeep: "#76551F",
  maroon: "#831B42",
  maroonDeep: "#430B22",
  pureWhite: "#FFFFFF",
  border: "rgba(224,185,84,0.23)",
  glass: "rgba(255,255,255,0.025)",
  glassStrong: "rgba(255,255,255,0.05)",
  danger: "#B33B61",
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

export const radii = {
  small: 8,
  medium: 12,
  large: 18,
  xlarge: 24,
  pill: 999
} as const;
