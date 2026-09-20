import { Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { Box, Text } from '../theme/components';
import type { LucideIcon } from 'lucide-react-native';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface PrimaryButtonProps {
  label?: string;
  icon?: LucideIcon;
  onPress: () => void;
  variant?: 'primary' | 'danger' | 'compact' | 'secondary';
  disabled?: boolean;
}

export function PrimaryButton({ label, icon: Icon, onPress, variant = 'primary', disabled }: PrimaryButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const isCompact = variant === 'compact';
  const isSecondary = variant === 'secondary';

  const bgColor = isSecondary ? 'transparent' : variant === 'danger' ? 'danger' : 'brandPrimary';

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => { if (!disabled) scale.value = withSpring(0.97); }}
      onPressOut={() => { scale.value = withSpring(1); }}
      style={animatedStyle}
      disabled={disabled}
    >
      <Box
        bg={isCompact ? 'backgroundElevated' : bgColor}
        borderRadius="pill"
        paddingVertical={isCompact ? 's' : 'm'}
        paddingHorizontal={isCompact ? 's' : 'xl'}
        width={isCompact ? 40 : undefined}
        height={isCompact ? 40 : undefined}
        justifyContent="center"
        alignItems="center"
        borderWidth={isSecondary ? 1 : 0}
        borderColor={isSecondary ? 'cardBorderDefault' : 'transparent'}
        opacity={disabled ? 0.5 : 1}
        {...(!isCompact && { flexDirection: 'row', gap: 's', minHeight: 56 })}
      >
        {Icon && <Icon size={20} color={isCompact ? '#E2E2E9' : '#FFFFFF'} />}
        {label && <Text variant="buttonLabel" color={isSecondary ? 'textSecondary' : 'white'}>{label}</Text>}
      </Box>
    </AnimatedPressable>
  );
}
