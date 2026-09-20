import { createTheme } from '@shopify/restyle';

const palette = {
  mainBackground: '#0F111A',
  backgroundElevated: '#1A1C29',
  cardDefault: '#2B2E42',
  cardMuted: '#272A3D',
  cardBorderDefault: '#33364D',
  statCardBackground: '#1E293B',
  ringTrackBackground: '#2B2C37',

  indigo50: '#E1E0FF',
  indigo100: '#C0C1FF',
  indigoRing: '#BCC2FF',
  indigoBorder: '#8B8DF2',
  indigoButton: '#6063EE',
  indigoPill: '#4648D4',

  orangeIconBg: '#FFDBCA',
  orangeIconFg: '#9D4300',
  orangeStreak: '#FD761A',

  tealIconBg: '#ACEDFF',
  tealIconFg: '#006577',

  greenBg: '#34D399',
  green: '#10B981',

  redBg: '#FFDAD6',
  red: '#BA1A1A',

  white: '#FFFFFF',
  gray100: '#E2E2E9',
  gray200: '#C7C6D4',
  gray300: '#94A3B8',
  gray400: '#6B7280',
};

const theme = createTheme({
  colors: {
    mainBackground: palette.mainBackground,
    backgroundElevated: palette.backgroundElevated,

    cardBackground: palette.cardDefault,
    cardBackgroundMuted: palette.cardMuted,
    cardBorderDefault: palette.cardBorderDefault,
    cardBorderSelected: palette.indigoBorder,
    statCardBackground: palette.statCardBackground,

    textPrimary: palette.white,
    textSecondary: palette.gray200,
    textMuted: palette.gray300,
    textLabel: palette.gray400,

    brandPrimary: palette.indigoButton,
    brandPrimaryLight: palette.indigo50,
    brandPill: palette.indigoPill,
    ringColor: palette.indigoRing,
    ringTrack: palette.ringTrackBackground,

    iconBgIndigo: palette.indigo50,
    iconFgIndigo: palette.indigoButton,
    iconBgOrange: palette.orangeIconBg,
    iconFgOrange: palette.orangeIconFg,
    iconBgTeal: palette.tealIconBg,
    iconFgTeal: palette.tealIconFg,
    streakFlame: palette.orangeStreak,

    success: palette.green,
    successBg: palette.greenBg,
    danger: palette.red,
    dangerBg: palette.redBg,

    white: palette.white,
    transparent: 'transparent',
  },
  spacing: {
    xxs: 4,
    xs: 8,
    s: 12,
    m: 16,
    l: 20,
    xl: 24,
    xxl: 32,
    xxxl: 40,
  },
  borderRadii: {
    s: 12,
    m: 16,
    l: 20,
    xl: 24,
    pill: 999,
  },
  textVariants: {
    screenTitle: {
      fontSize: 32,
      fontWeight: '800',
      fontFamily: 'PlusJakartaSans_800ExtraBold',
      color: 'textPrimary',
      lineHeight: 38,
    },
    screenSubtitle: {
      fontSize: 16,
      fontWeight: '400',
      fontFamily: 'HankenGrotesk_400Regular',
      color: 'textSecondary',
      lineHeight: 22,
    },
    heroNumber: {
      fontSize: 64,
      fontWeight: '800',
      fontFamily: 'PlusJakartaSans_800ExtraBold',
      color: 'textPrimary',
    },
    statNumber: {
      fontSize: 36,
      fontWeight: '800',
      fontFamily: 'PlusJakartaSans_800ExtraBold',
      color: 'textPrimary',
    },
    statLabel: {
      fontSize: 14,
      fontWeight: '500',
      fontFamily: 'HankenGrotesk_500Medium',
      color: 'textMuted',
    },
    cardValue: {
      fontSize: 28,
      fontWeight: '800',
      fontFamily: 'PlusJakartaSans_800ExtraBold',
      color: 'textPrimary',
    },
    overline: {
      fontSize: 12,
      fontWeight: '700',
      fontFamily: 'HankenGrotesk_700Bold',
      color: 'textLabel',
      letterSpacing: 0.8,
      textTransform: 'uppercase',
    },
    body: {
      fontSize: 16,
      fontWeight: '400',
      fontFamily: 'HankenGrotesk_400Regular',
      color: 'textSecondary',
      lineHeight: 22,
    },
    badge: {
      fontSize: 13,
      fontWeight: '700',
      fontFamily: 'HankenGrotesk_700Bold',
      color: 'brandPrimaryLight',
    },
    buttonLabel: {
      fontSize: 16,
      fontWeight: '700',
      fontFamily: 'HankenGrotesk_700Bold',
      color: 'white',
    },
    linkLabel: {
      fontSize: 15,
      fontWeight: '500',
      fontFamily: 'HankenGrotesk_500Medium',
      color: 'textSecondary',
    },
    defaults: {
      fontSize: 16,
      fontFamily: 'HankenGrotesk_400Regular',
      color: 'textPrimary',
    },
  },
  cardVariants: {
    defaults: {
      borderRadius: 'xl',
      padding: 'l',
      backgroundColor: 'cardBackground',
      borderWidth: 1,
      borderColor: 'cardBorderDefault',
    },
    selected: { borderWidth: 2, borderColor: 'cardBorderSelected' },
    muted: {
      backgroundColor: 'cardBackgroundMuted',
      opacity: 0.6,
      borderWidth: 0,
    },
    stat: { backgroundColor: 'statCardBackground', borderWidth: 0 },
  },
});

export type Theme = typeof theme;
export default theme;
