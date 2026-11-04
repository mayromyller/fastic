import { Pressable } from "react-native";
import { Box, Text } from "@/theme/components";

interface OptionCardProps {
  title: string;
  caption?: string;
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
        minHeight={caption ? 64 : 48}
        justifyContent="center"
        borderRadius="md"
        borderWidth={selected ? 2 : 1}
        borderColor={selected ? "orange" : "line"}
        backgroundColor={selected ? "orangeTint" : "surface"}
        style={{ paddingHorizontal: selected ? 9 : 10, paddingVertical: 7 }}
      >
        <Text
          variant={caption ? "numeral" : "bodyStrong"}
          fontSize={caption ? 20 : 16}
          lineHeight={caption ? 26 : 24}
          numberOfLines={1}
        >
          {title}
        </Text>
        {caption && (
          <Text variant="caption" numberOfLines={1}>
            {caption}
          </Text>
        )}
      </Box>
    </Pressable>
  );
}
