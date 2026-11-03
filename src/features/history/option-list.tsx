import { Pressable } from "react-native";
import { Box, Text } from "../../theme/components";
import { Radio } from "../../components/radio";

interface Option {
  key: string;
  label: string;
}

interface OptionListProps {
  options: Option[];
  selectedKey: string;
  onSelect: (key: string) => void;
  variant: "bodyStrong" | "numeral";
}

// Lista de escolha única usada nas folhas de mês e de ano.
export function OptionList({ options, selectedKey, onSelect, variant }: OptionListProps) {
  return (
    <Box>
      {options.map((option) => {
        const selected = option.key === selectedKey;
        return (
          <Pressable
            key={option.key}
            onPress={() => onSelect(option.key)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
          >
            {({ pressed }) => (
              <Box
                minHeight={56}
                flexDirection="row"
                alignItems="center"
                justifyContent="space-between"
                borderBottomWidth={1}
                borderBottomColor="line"
                backgroundColor={pressed ? "surfaceRaised" : "transparent"}
              >
                <Text variant={variant}>{option.label}</Text>
                <Radio selected={selected} />
              </Box>
            )}
          </Pressable>
        );
      })}
    </Box>
  );
}
