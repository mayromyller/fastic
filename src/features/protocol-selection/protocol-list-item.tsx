import { Pressable } from "react-native";
import { ChevronRight } from "lucide-react-native";
import { Box, Text } from "../../theme/components";
import { palette } from "../../theme/theme";
import { Radio } from "../../components/radio";
import { sentenceCase } from "../../utils/format";
import { protocolIconMap } from "./protocol-icons";

// O acento do protocolo aparece só na cor do ícone.
const accentColor: Record<string, string> = {
  indigo: palette.ink,
  orange: palette.orangeInk,
  teal: palette.window,
  muted: palette.inkFaint,
};

interface ProtocolListItemProps {
  id: string;
  label: string;
  levelLabel: string;
  iconName: string;
  accent: string;
  isCustom: boolean;
  isSelected: boolean;
  onPress: (id: string) => void;
}

export function ProtocolListItem({
  id,
  label,
  levelLabel,
  iconName,
  accent,
  isCustom,
  isSelected,
  onPress,
}: ProtocolListItemProps) {
  const Icon = protocolIconMap[iconName] || protocolIconMap.Clock;
  const isSaved = isCustom && label !== "Personalizado";
  const isEmptyCustom = isCustom && !isSaved;
  const level = isCustom ? (isSaved ? "Seu protocolo" : "Crie o seu") : sentenceCase(levelLabel);

  return (
    <Pressable
      onPress={() => onPress(id)}
      accessibilityRole={isCustom ? "button" : "radio"}
      accessibilityState={{ selected: isSelected }}
    >
      {({ pressed }) => (
        <Box
          flexDirection="row"
          alignItems="center"
          gap="s4"
          minHeight={72}
          paddingVertical="s3"
          paddingHorizontal="s4"
          borderRadius="md"
          backgroundColor={
            isSelected
              ? "orangeTint"
              : pressed
                ? "surfaceRaised"
                : isEmptyCustom
                  ? "transparent"
                  : "surface"
          }
          borderWidth={isSelected ? 2 : isEmptyCustom ? 1.5 : 1}
          borderColor={isSelected ? "orange" : isEmptyCustom ? "lineStrong" : "line"}
          style={isEmptyCustom && !isSelected ? { borderStyle: "dashed" } : undefined}
        >
          <Icon size={24} color={accentColor[accent] || palette.inkFaint} strokeWidth={1.75} />
          <Box flex={1} flexDirection="row" alignItems="baseline" flexWrap="wrap" columnGap="s3">
            <Text variant="numeral" color={isEmptyCustom ? "inkMuted" : "ink"}>
              {label}
            </Text>
            <Text variant="bodyStrong" color={isSelected ? "ink" : "inkMuted"}>
              {level}
            </Text>
          </Box>
          {isCustom ? (
            <ChevronRight size={24} color={palette.inkMuted} strokeWidth={1.75} />
          ) : (
            <Radio selected={isSelected} />
          )}
        </Box>
      )}
    </Pressable>
  );
}
