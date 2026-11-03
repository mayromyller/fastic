import { Pressable } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { Box, Text } from "../theme/components";
import type { ColorKey } from "../theme/theme";
import { duration, timing } from "../theme/motion";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  block?: boolean;
  disabled?: boolean;
}

const variantStyles: Record<ButtonVariant, { bg: ColorKey; fg: ColorKey; outlined: boolean }> = {
  primary: { bg: "orange", fg: "onOrange", outlined: false },
  secondary: { bg: "transparent", fg: "ink", outlined: true },
  ghost: { bg: "transparent", fg: "ink", outlined: false },
  danger: { bg: "transparent", fg: "danger", outlined: true },
};

// Botão Fastic: 56px de altura, raio 12, rótulo 19/700. Um único primary por tela.
export function Button({
  label,
  onPress,
  variant = "primary",
  block = false,
  disabled = false,
}: ButtonProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const style = variantStyles[variant];
  const bg: ColorKey = disabled ? "surfaceRaised" : style.bg;
  const fg: ColorKey = disabled ? "inkMuted" : style.fg;

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withTiming(0.98, timing(duration.fast));
      }}
      onPressOut={() => {
        scale.value = withTiming(1, timing(duration.fast));
      }}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={[block && { alignSelf: "stretch" }, animatedStyle]}
    >
      <Box
        height={56}
        paddingHorizontal={variant === "ghost" ? "s3" : "s6"}
        borderRadius="md"
        backgroundColor={bg}
        borderWidth={style.outlined && !disabled ? 1.5 : 0}
        borderColor="lineStrong"
        alignItems="center"
        justifyContent="center"
      >
        <Text variant="button" color={fg}>
          {label}
        </Text>
      </Box>
    </AnimatedPressable>
  );
}
