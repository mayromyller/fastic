import { Pressable } from "react-native";
import { Box, Text } from "@/theme/components";
import { fonts } from "@/theme/theme";

interface OptionCardProps {
  title: string;
  caption: string;
  selected: boolean;
  onPress: () => void;
}

export function OptionCard({ title, caption, selected, onPress }: OptionCardProps) {
  return (
    <Pressable
      style={{ flex: 1 }}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
    >
      <Box
        height={64}
        justifyContent="center"
        paddingVertical="s2"
        borderRadius="md"
        borderWidth={selected ? 2 : 1}
        borderColor={selected ? "orange" : "line"}
        backgroundColor={selected ? "orangeTint" : "surface"}
        style={{ paddingHorizontal: selected ? 9 : 10 }}
      >
        <Text variant="numeral" fontFamily={fonts.displayBold} fontSize={19} lineHeight={24}>
          {title}
        </Text>
        <Text variant="caption" numberOfLines={1}>
          {caption}
        </Text>
      </Box>
    </Pressable>
  );
}
