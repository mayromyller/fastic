import { Pressable } from "react-native";
import { Box, Text } from "@/theme/components";

const OPTION_RADIUS = 8;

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
  return (
    <Box
      flexDirection="row"
      padding="s1"
      gap="s1"
      borderRadius="md"
      backgroundColor="surfaceRaised"
      accessibilityRole="radiogroup"
    >
      {options.map((option) => {
        const selected = option.key === value;
        return (
          <Pressable
            key={option.key}
            style={{ flex: 1 }}
            onPress={() => onSelect(option.key)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
          >
            <Box
              height={height}
              borderWidth={selected ? 1 : 0}
              borderColor="line"
              backgroundColor={selected ? "surface" : "transparent"}
              alignItems="center"
              justifyContent="center"
              style={{ borderRadius: OPTION_RADIUS }}
            >
              <Text variant="bodyStrong" color={selected ? "ink" : "inkMuted"}>
                {option.label}
              </Text>
            </Box>
          </Pressable>
        );
      })}
    </Box>
  );
}
