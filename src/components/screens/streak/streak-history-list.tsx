import { Box, Text } from "@/theme/components";
import { fonts } from "@/theme/theme";

interface StreakHistoryRow {
  key: string;
  title: string;
  range: string;
  tag: string;
  ratio: number;
}

export function StreakHistoryList({ rows }: { rows: StreakHistoryRow[] }) {
  return (
    <Box marginTop="s10">
      <Text variant="title" accessibilityRole="header">
        Histórico de sequências
      </Text>
      {rows.length === 0 ? (
        <Text variant="body" color="inkMuted" marginTop="s2">
          Quando você completar 2 dias seguidos, a sequência aparece aqui.
        </Text>
      ) : (
        <Box marginTop="s2">
          {rows.map((row) => (
            <Box key={row.key} paddingVertical="s3" borderBottomWidth={1} borderBottomColor="line">
              <Box flexDirection="row" alignItems="baseline" justifyContent="space-between">
                <Text variant="numeral">{row.title}</Text>
                {row.tag !== "" && (
                  <Text variant="caption" fontFamily={fonts.semiBold}>
                    {row.tag}
                  </Text>
                )}
              </Box>
              <Text variant="caption">{row.range}</Text>
              <Box
                height={4}
                marginTop="s2"
                borderRadius="sm"
                backgroundColor="track"
                overflow="hidden"
              >
                <Box
                  height="100%"
                  backgroundColor="lineStrong"
                  style={{ width: `${row.ratio * 100}%` }}
                />
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
