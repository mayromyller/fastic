import { Image, Pressable } from "react-native";
import { ChevronRight } from "lucide-react-native";
import { Box, Text } from "@/theme/components";
import { palette } from "@/theme/theme";

interface HistorySummaryProps {
  total: string;
  streakValue: string;
  streakUnit: string;
  streakLabel: string;
  onOpenStreak?: () => void;
}

export function HistorySummary({
  total,
  streakValue,
  streakUnit,
  streakLabel,
  onOpenStreak,
}: HistorySummaryProps) {
  return (
    <Box
      flexDirection="row"
      alignItems="flex-end"
      paddingTop="s2"
      style={{ paddingBottom: 22 }}
      borderBottomWidth={1}
      borderBottomColor="line"
    >
      <Box flex={1} flexDirection="row" alignItems="flex-end" style={{ gap: 40 }}>
        <Box flexShrink={1}>
          <Text variant="summary" numberOfLines={1} adjustsFontSizeToFit>
            {total}
          </Text>
          <Text variant="caption" marginTop="s1" numberOfLines={1}>
            Total de jejuns
          </Text>
        </Box>
        <Box flexShrink={1}>
          <Box flexDirection="row" alignItems="baseline" gap="s1">
            <Text variant="summary" numberOfLines={1} adjustsFontSizeToFit flexShrink={1}>
              {streakValue}
            </Text>
            <Text variant="body" color="inkMuted">
              {streakUnit}
            </Text>
          </Box>
          <Pressable
            onPress={onOpenStreak}
            accessibilityRole="button"
            accessibilityLabel="Abrir sequência"
          >
            <Box flexDirection="row" alignItems="center" gap="s1" marginTop="s1">
              <Text variant="caption" numberOfLines={1}>
                {streakLabel}
              </Text>
              <ChevronRight size={16} color={palette.inkMuted} strokeWidth={1.75} />
            </Box>
          </Pressable>
        </Box>
      </Box>
      <Image
        source={require("@/assets/images/mascot/mascot-thinking.png")}
        style={{ width: 96, height: 96, marginRight: -6, marginBottom: -10 }}
      />
    </Box>
  );
}
