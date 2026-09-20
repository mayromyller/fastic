import { Box } from '../theme/components';
import type { Theme } from '../theme/theme';
import type { LucideIcon } from 'lucide-react-native';

type ColorKey = keyof Theme['colors'];

interface IconCircleProps {
  icon: LucideIcon;
  bgColor: ColorKey;
  fgColor: string;
  size?: number;
}

export function IconCircle({ icon: Icon, bgColor, fgColor, size = 64 }: IconCircleProps) {
  return (
    <Box
      width={size}
      height={size}
      borderRadius="pill"
      backgroundColor={bgColor}
      justifyContent="center"
      alignItems="center"
    >
      <Icon size={size * 0.5} color={fgColor} />
    </Box>
  );
}
