import { Pressable } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { Box } from "@/theme/components";
import { palette } from "@/theme/theme";

interface StepperButtonProps {
  icon: LucideIcon;
  label: string;
  disabled?: boolean;
  onPress: () => void;
}

export function StepperButton({
  icon: Icon,
  label,
  disabled = false,
  onPress,
}: StepperButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      {({ pressed }) => (
        <Box
          width={44}
          height={44}
          borderRadius="md"
          borderWidth={1.5}
          borderColor={disabled ? "line" : "lineStrong"}
          backgroundColor={pressed ? "surfaceRaised" : "transparent"}
          alignItems="center"
          justifyContent="center"
        >
          <Icon size={24} color={disabled ? palette.inkFaint : palette.ink} strokeWidth={1.75} />
        </Box>
      )}
    </Pressable>
  );
}
