const HERO_HEIGHT = 340;
const SHEET_OVERLAP = 24;
const FORM_HEIGHT = 352;

interface WelcomeHeroHeightInput {
  windowHeight: number;
  verticalInsets: number;
  keyboardHeight: number;
}

export function welcomeHeroHeight({
  windowHeight,
  verticalInsets,
  keyboardHeight,
}: WelcomeHeroHeightInput): number {
  if (keyboardHeight <= 0) return HERO_HEIGHT;
  const available = windowHeight - verticalInsets - keyboardHeight;
  return Math.min(HERO_HEIGHT, Math.max(0, available - FORM_HEIGHT + SHEET_OVERLAP));
}
