import { Pressable } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { Box } from '../theme/components';
import { palette } from '../theme/theme';

interface IconButtonProps {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  plain?: boolean;
}

// Botão só de ícone, 48×48, raio 12. plain = sem fundo (barra do topo).
export function IconButton({ icon: Icon, label, onPress, plain = false }: IconButtonProps) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
      {({ pressed }) => (
        <Box
          width={48}
          height={48}
          borderRadius="md"
          backgroundColor={plain && !pressed ? 'transparent' : 'surfaceRaised'}
          alignItems="center"
          justifyContent="center"
        >
          <Icon size={24} color={palette.ink} strokeWidth={1.75} />
        </Box>
      )}
    </Pressable>
  );
}
