import { createTheme } from "@shopify/restyle";

// Tokens do tema Dia do Fastic Design System (tokens/colors.css).
export const palette = {
  ground: "#FFFFFF",
  surface: "#FFFFFF",
  surfaceRaised: "#F6F3F0",
  line: "#E5E0DD",
  lineStrong: "#8B8580",
  track: "#ECE7E3",
  ink: "#1D1713",
  inkMuted: "#5E5651",
  inkFaint: "#746D68",
  orange: "#F25914",
  onOrange: "#FFFFFF",
  orangeInk: "#C33C00",
  orangeTint: "#FFEBE0",
  window: "#467460",
  windowMark: "#67917E",
  danger: "#981B44",
  scrim: "rgba(0,0,0,0.55)",
  welcomeHero: "#FCF3EA",
};

export const fonts = {
  regular: "DMSans-Regular",
  medium: "DMSans-Medium",
  semiBold: "DMSans-SemiBold",
  bold: "DMSans-Bold",
  displaySemiBold: "DMSansDisplay-SemiBold",
  displayBold: "DMSansDisplay-Bold",
};

const theme = createTheme({
  colors: {
    ...palette,
    transparent: "transparent",
  },
  spacing: {
    s0: 0,
    s1: 4,
    s2: 8,
    s3: 12,
    s4: 16,
    s5: 20,
    s6: 24,
    s8: 32,
    s10: 40,
    s12: 48,
    s16: 64,
  },
  borderRadii: {
    sm: 6,
    md: 12,
    lg: 24,
    full: 999,
  },
  textVariants: {
    timer: {
      fontFamily: fonts.displayBold,
      fontSize: 56,
      lineHeight: 56,
      letterSpacing: -1.12,
      color: "ink",
    },
    timerSeconds: {
      fontFamily: fonts.displaySemiBold,
      fontSize: 24,
      lineHeight: 28,
      color: "inkMuted",
    },
    summary: {
      fontFamily: fonts.displayBold,
      fontSize: 72,
      lineHeight: 72,
      letterSpacing: -2.16,
      color: "ink",
    },
    homeHero: {
      fontFamily: fonts.displayBold,
      fontSize: 32,
      lineHeight: 36,
      letterSpacing: -0.64,
      color: "ink",
    },
    homeMetric: {
      fontFamily: fonts.displayBold,
      fontSize: 28,
      lineHeight: 32,
      letterSpacing: -0.56,
      color: "ink",
    },
    eyebrow: {
      fontFamily: fonts.regular,
      fontSize: 12,
      lineHeight: 16,
      letterSpacing: 0.96,
      textTransform: "uppercase",
      color: "inkMuted",
    },
    titleXl: {
      fontFamily: fonts.displayBold,
      fontSize: 34,
      lineHeight: 40,
      letterSpacing: -0.68,
      color: "ink",
    },
    title: {
      fontFamily: fonts.displayBold,
      fontSize: 22,
      lineHeight: 28,
      letterSpacing: -0.22,
      color: "ink",
    },
    numeralLg: {
      fontFamily: fonts.displayBold,
      fontSize: 40,
      lineHeight: 44,
      letterSpacing: -0.8,
      color: "ink",
    },
    numeral: {
      fontFamily: fonts.displaySemiBold,
      fontSize: 22,
      lineHeight: 28,
      letterSpacing: -0.22,
      color: "ink",
    },
    bodyLg: {
      fontFamily: fonts.regular,
      fontSize: 18,
      lineHeight: 26,
      color: "ink",
    },
    body: {
      fontFamily: fonts.regular,
      fontSize: 16,
      lineHeight: 24,
      color: "ink",
    },
    bodyStrong: {
      fontFamily: fonts.semiBold,
      fontSize: 16,
      lineHeight: 24,
      color: "ink",
    },
    button: {
      fontFamily: fonts.bold,
      fontSize: 19,
      lineHeight: 24,
      color: "ink",
    },
    barTitle: {
      fontFamily: fonts.semiBold,
      fontSize: 17,
      lineHeight: 24,
      color: "ink",
    },
    caption: {
      fontFamily: fonts.regular,
      fontSize: 14,
      lineHeight: 20,
      color: "inkMuted",
    },
    streakHero: {
      fontFamily: fonts.displayBold,
      fontSize: 96,
      lineHeight: 100,
      letterSpacing: -2.4,
      color: "ink",
    },
    headline: {
      fontFamily: fonts.semiBold,
      fontSize: 18,
      lineHeight: 26,
      color: "ink",
    },
    calendarDay: {
      fontFamily: fonts.displayBold,
      fontSize: 16,
      lineHeight: 22,
      color: "ink",
    },
    bannerTitle: {
      fontFamily: fonts.semiBold,
      fontSize: 13,
      lineHeight: 20,
      letterSpacing: 0.13,
      color: "orange",
    },
    bannerBody: {
      fontFamily: fonts.regular,
      fontSize: 15,
      lineHeight: 21,
      color: "ground",
    },
    label: {
      fontFamily: fonts.semiBold,
      fontSize: 13,
      lineHeight: 16,
      letterSpacing: 0.13,
      color: "ink",
    },
    defaults: {
      fontFamily: fonts.regular,
      fontSize: 16,
      color: "ink",
    },
  },
});

export type Theme = typeof theme;
export type ColorKey = keyof Theme["colors"];
export default theme;
