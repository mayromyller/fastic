import { Pressable } from "react-native";
import { ChevronDown } from "lucide-react-native";
import { Box, Text } from "../../theme/components";
import { palette } from "../../theme/theme";

interface PeriodSelectorProps {
  monthName: string;
  year: string;
  onOpenMonth: () => void;
  onOpenYear: () => void;
}

// "Outubro ▾  2026 ▾": primeiro o mês, depois o ano; cada um abre a sua folha.
export function PeriodSelector({ monthName, year, onOpenMonth, onOpenYear }: PeriodSelectorProps) {
  return (
    <Box
      flexDirection="row"
      alignItems="center"
      justifyContent="space-between"
      gap="s4"
      marginTop="s8"
      paddingBottom="s2"
      borderBottomWidth={1}
      borderBottomColor="line"
    >
      <Pressable
        onPress={onOpenMonth}
        accessibilityRole="button"
        accessibilityLabel={`Escolher mês, ${monthName}`}
      >
        <Box minHeight={48} flexDirection="row" alignItems="center" gap="s1">
          <Text variant="title">{monthName}</Text>
          <ChevronDown size={20} color={palette.ink} strokeWidth={1.75} />
        </Box>
      </Pressable>
      <Pressable
        onPress={onOpenYear}
        accessibilityRole="button"
        accessibilityLabel={`Escolher ano, ${year}`}
      >
        <Box minHeight={48} flexDirection="row" alignItems="center" gap="s1">
          <Text variant="title" color="inkMuted">
            {year}
          </Text>
          <ChevronDown size={20} color={palette.inkMuted} strokeWidth={1.75} />
        </Box>
      </Pressable>
    </Box>
  );
}
