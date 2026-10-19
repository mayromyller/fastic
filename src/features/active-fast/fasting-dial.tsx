import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { Box, Text } from '../../theme/components';
import { useEffect, type ReactNode } from 'react';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const RADIUS = 155;
const STROKE = 14;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface FastingRingProps {
  progress: number;
  label: string;
  timeDisplay: ReactNode;
  isActive?: boolean;
}

export function FastingRing({ progress, label, timeDisplay, isActive = false }: FastingRingProps) {
  const progressValue = useSharedValue(0);
  const glowOpacity = useSharedValue(0.25);

  useEffect(() => {
    progressValue.value = withTiming(progress, {
      duration: 800,
      easing: Easing.out(Easing.cubic),
    });
  }, [progress]);

  useEffect(() => {
    if (isActive) {
      glowOpacity.value = withRepeat(
        withSequence(
          withTiming(0.45, { duration: 2000 }),
          withTiming(0.25, { duration: 2000 })
        ),
        -1,
        true
      );
    } else {
      glowOpacity.value = withTiming(0.25, { duration: 300 });
    }
  }, [isActive]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: CIRCUMFERENCE * (1 - progressValue.value),
  }));

  const glowStyle = useAnimatedStyle(() => ({
    shadowOpacity: glowOpacity.value,
  }));

  const ringSize = (RADIUS + STROKE) * 2;

  return (
    <Box alignItems="center" justifyContent="center">
      <Animated.View
        style={[
          {
            width: ringSize,
            height: ringSize,
            shadowColor: '#BCC2FF',
            shadowRadius: 24,
            shadowOffset: { width: 0, height: 0 },
          },
          glowStyle,
        ]}
      >
        <Svg width={ringSize} height={ringSize}>
          <Circle
            cx={RADIUS + STROKE}
            cy={RADIUS + STROKE}
            r={RADIUS}
            stroke="#2B2C37"
            strokeWidth={STROKE}
            fill="none"
          />
          <AnimatedCircle
            cx={RADIUS + STROKE}
            cy={RADIUS + STROKE}
            r={RADIUS}
            stroke="#BCC2FF"
            strokeWidth={STROKE}
            fill="none"
            strokeDasharray={CIRCUMFERENCE}
            animatedProps={animatedProps}
            strokeLinecap="round"
            transform={`rotate(-90 ${RADIUS + STROKE} ${RADIUS + STROKE})`}
          />
        </Svg>
      </Animated.View>

      <Box position="absolute" alignItems="center">
        <Text variant="overline" color="brandPrimaryLight">{label}</Text>
        <Box marginTop="xs">{timeDisplay}</Box>
      </Box>
    </Box>
  );
}
