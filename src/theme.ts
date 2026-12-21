export const colors = {
  ink: "#171A22",
  inkSoft: "#303744",
  canvas: "#F6F8FB",
  paper: "#FFFFFF",
  line: "#E7EBF0",
  muted: "#758092",
  red: "#C95560",
  redDeep: "#AD414D",
  babyBlue: "#B8D9EC",
  babyBlueDeep: "#78B6D7",
  gold: "#B99A62",
  goldSoft: "#EDE4D2",
  success: "#367A67",
  danger: "#B74752",
  night: "#10141D",
  nightSoft: "#192231"
} as const;

/**
 * WOLVEX visual system:
 * restrained graphite, warm ivory and brushed champagne.
 * Keep effects low-contrast so typography and spacing lead the interface.
 */
export const luxury = {
  background: "#090B0E",
  backgroundRaised: "#101318",
  surface: "#15191F",
  surfaceRaised: "#1B2027",
  white: "#F4F1E9",
  whiteSoft: "#DCD7CC",
  muted: "#A29D92",
  mutedDim: "#77736B",
  gold: "#B99A62",
  goldBright: "#D6C18E",
  goldPale: "#E9DDBE",
  goldDeep: "#806541",
  border: "rgba(214,193,142,0.19)",
  glass: "rgba(255,255,255,0.035)",
  glassStrong: "rgba(255,255,255,0.065)",
  danger: "#E07F79",
  success: "#8CB79D"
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
