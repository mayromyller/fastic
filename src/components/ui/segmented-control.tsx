import { useEffect } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { Box } from "@/theme/components";
import { duration, timing } from "@/theme/motion";
import { fonts, palette } from "@/theme/theme";

const OPTION_RADIUS = 8;
const OPTION_INSET = 2;
const TRACK_INSET = 2;

interface SegmentLabelProps {
  label: string;
  index: number;
  position: SharedValue<number>;
}

function SegmentLabel({ label, index, position }: SegmentLabelProps) {
  const colorStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      position.get(),
      [index - 1, index, index + 1],
      [palette.inkMuted, palette.ink, palette.inkMuted],
    ),
  }));

  return <Animated.Text style={[styles.label, colorStyle]}>{label}</Animated.Text>;
}

interface SegmentedControlProps<Key extends string> {
  options: { key: Key; label: string }[];
  value: Key;
  height: number;
  onSelect: (key: Key) => void;
}

export function SegmentedControl<Key extends string>({
  options,
  value,
  height,
  onSelect,
}: SegmentedControlProps<Key>) {
  const selectedIndex = options.findIndex((option) => option.key === value);
  const position = useSharedValue(selectedIndex);

  useEffect(() => {
    position.set(withTiming(selectedIndex, timing(duration.base)));
  }, [position, selectedIndex]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: `${position.get() * 100}%` }],
  }));

  return (
    <Box
      paddingVertical="s1"
      borderRadius="md"
      backgroundColor="surfaceRaised"
      accessibilityRole="radiogroup"
      style={{ paddingHorizontal: TRACK_INSET }}
    >
      <Box flexDirection="row">
        <Animated.View
          style={[styles.indicator, { width: `${100 / options.length}%` }, indicatorStyle]}
        >
          <Box
            flex={1}
            borderWidth={1}
            borderColor="line"
            backgroundColor="surface"
            style={{ borderRadius: OPTION_RADIUS }}
          />
        </Animated.View>
        {options.map((option, index) => (
          <Pressable
            key={option.key}
            style={{ flex: 1 }}
            onPress={() => onSelect(option.key)}
            accessibilityRole="radio"
            accessibilityState={{ selected: index === selectedIndex }}
          >
            <Box height={height} alignItems="center" justifyContent="center">
              <SegmentLabel label={option.label} index={index} position={position} />
            </Box>
          </Pressable>
        ))}
      </Box>
    </Box>
  );
}

const styles = StyleSheet.create({
  indicator: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    paddingHorizontal: OPTION_INSET,
  },
  label: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    lineHeight: 24,
  },
});
