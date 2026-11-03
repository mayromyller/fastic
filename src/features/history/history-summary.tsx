import { Box, Text } from "../../theme/components";

interface HistorySummaryProps {
  totalFasts: number;
  currentStreak: number;
}

export function HistorySummary({ totalFasts, currentStreak }: HistorySummaryProps) {
  return (
    <Box
      flexDirection="row"
      alignItems="flex-end"
      gap="s12"
      paddingTop="s2"
      paddingBottom="s6"
      borderBottomWidth={1}
      borderBottomColor="line"
    >
      <Box>
        <Text variant="summary">{totalFasts}</Text>
        <Text variant="caption" marginTop="s1">
          Total de jejuns
        </Text>
      </Box>
      <Box>
        <Box flexDirection="row" alignItems="baseline" gap="s1">
          <Text variant="summary">{currentStreak}</Text>
          <Text variant="body" color="inkMuted">
            {currentStreak === 1 ? "dia" : "dias"}
          </Text>
        </Box>
        <Text variant="caption" marginTop="s1">
          Sequência atual
        </Text>
      </Box>
    </Box>
  );
}
