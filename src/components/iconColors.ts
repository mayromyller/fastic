import type { Theme } from '../theme/theme';

type ColorKey = keyof Theme['colors'];

export const accentColors: Record<string, { bg: ColorKey; fg: string }> = {
  indigo: { bg: 'iconBgIndigo', fg: '#6063EE' },
  orange: { bg: 'iconBgOrange', fg: '#9D4300' },
  teal: { bg: 'iconBgTeal', fg: '#006577' },
  muted: { bg: 'cardBorderDefault', fg: '#94A3B8' },
};
