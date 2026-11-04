import type { ReactNode } from "react";
import { Pressable } from "react-native";
import { ChevronRight, type LucideIcon } from "lucide-react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { Box, Text } from "@/theme/components";
import { duration, timing } from "@/theme/motion";
import { palette, type ColorKey } from "@/theme/theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface SummaryCardProps {
  icon: LucideIcon;
  iconColor: ColorKey;
  iconBackground: ColorKey;
  title: string;
  value: string;
  unit: string;
  caption: string;
  accessibilityLabel: string;
  onPress?: () => void;
  children: ReactNode;
}

export function SummaryCard({
  icon: Icon,
  iconColor,
  iconBackground,
  title,
  value,
  unit,
  caption,
  accessibilityLabel,
  onPress,
  children,
}: SummaryCardProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withTiming(0.98, timing(duration.fast));
      }}
      onPressOut={() => {
        scale.value = withTiming(1, timing(duration.fast));
      }}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={animatedStyle}
    >
      <Box
        gap="s2"
        paddingVertical="s3"
        style={{ paddingHorizontal: 14 }}
        borderRadius="md"
        backgroundColor="surface"
        borderWidth={1}
        borderColor="line"
      >
        <Box flexDirection="row" alignItems="center" style={{ gap: 10 }}>
          <Box
            width={32}
            height={32}
            borderRadius="sm"
            backgroundColor={iconBackground}
            alignItems="center"
            justifyContent="center"
          >
            <Icon size={20} color={palette[iconColor as keyof typeof palette]} strokeWidth={1.75} />
          </Box>
          <Text variant="bodyStrong" flex={1}>
            {title}
          </Text>
          <ChevronRight size={20} color={palette.inkMuted} strokeWidth={1.75} />
        </Box>
        <Box flexDirection="row" alignItems="flex-end" justifyContent="space-between" gap="s4">
          <Box flex={1} style={{ gap: 2 }}>
            <Box flexDirection="row" alignItems="baseline" flexWrap="wrap" style={{ gap: 6 }}>
              <Text variant="homeMetric" numberOfLines={1}>
                {value}
              </Text>
              {unit !== "" && (
                <Text variant="bodyStrong" color="inkMuted">
                  {unit}
                </Text>
              )}
            </Box>
            <Text variant="caption">{caption}</Text>
          </Box>
          {children}
        </Box>
      </Box>
    </AnimatedPressable>
  );
}
