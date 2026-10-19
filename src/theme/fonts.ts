import { useFonts } from 'expo-font';
import { fonts } from './theme';

// DM Sans estática: corte óptico 14 para texto e 32 para display (Fastic Design System).
export function useCustomFonts() {
  const [loaded, error] = useFonts({
    [fonts.regular]: require('../../assets/fonts/DMSans-Regular.ttf'),
    [fonts.medium]: require('../../assets/fonts/DMSans-Medium.ttf'),
    [fonts.semiBold]: require('../../assets/fonts/DMSans-SemiBold.ttf'),
    [fonts.bold]: require('../../assets/fonts/DMSans-Bold.ttf'),
    [fonts.displaySemiBold]: require('../../assets/fonts/DMSansDisplay-SemiBold.ttf'),
    [fonts.displayBold]: require('../../assets/fonts/DMSansDisplay-Bold.ttf'),
  });

  return { loaded, error };
}
