import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { Box, Text, Card } from '../../theme/components';
import { IconCircle } from '../../components/IconCircle';
import { accentColors } from '../../components/iconColors';
import { protocolIconMap } from './protocol-icons';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ProtocolCardProps {
  id: string;
  label: string;
  levelLabel: string;
  iconName: string;
  accent: string;
  isSelected: boolean;
  onPress: (id: string) => void;
}

export function ProtocolCard({ id, label, levelLabel, iconName, accent, isSelected, onPress }: ProtocolCardProps) {
  const scale = useSharedValue(1);
  const shadowOpacity = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    shadowOpacity: shadowOpacity.value,
  }));

  useEffect(() => {
    shadowOpacity.value = withTiming(isSelected ? 0.3 : 0, { duration: 220 });
  }, [isSelected]);

  const Icon = protocolIconMap[iconName] || protocolIconMap.Clock;
  const colors = accentColors[accent] || accentColors.muted;
  const isCustom = accent === 'muted';

  return (
    <AnimatedPressable
      onPressIn={() => { scale.value = withSpring(0.97); }}
      onPressOut={() => { scale.value = withSpring(1); }}
      onPress={() => onPress(id)}
      style={[animatedStyle, styles.card]}
    >
      <Card
        variant={isSelected ? 'selected' : isCustom ? 'muted' : undefined}
        alignItems="center"
        justifyContent="center"
        minHeight={180}
        height={180}
      >
        <IconCircle icon={Icon} bgColor={colors.bg} fgColor={colors.fg} size={64} />
        <Text variant="cardValue" marginTop="m" numberOfLines={1} adjustsFontSizeToFit>{label}</Text>
        <Text variant="overline" marginTop="xs">{levelLabel}</Text>
      </Card>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    shadowColor: '#8B8DF2',
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
});
