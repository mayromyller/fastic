import { useEffect } from "react";
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
import { palette } from "@/theme/theme";

const SPIN_DURATION = 900;

export function LoadingSpinner() {
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, {
        duration: SPIN_DURATION,
        easing: Easing.linear,
        reduceMotion: ReduceMotion.System,
      }),
      -1,
    );
  }, [rotation]);

  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.value}deg` }] }));

  return (
    <Animated.View style={style} accessibilityRole="progressbar" accessibilityLabel="Carregando">
      <Svg width={40} height={40} viewBox="0 0 40 40">
        <Circle
          cx={20}
          cy={20}
          r={16}
          fill="none"
          stroke={palette.onOrange}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray="30 100"
        />
      </Svg>
    </Animated.View>
  );
}
