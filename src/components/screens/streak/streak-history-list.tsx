import { Box, Text } from "@/theme/components";

interface StreakHistoryRow {
  key: string;
  title: string;
  range: string;
  tag: string;
  ratio: number;
  isRecord: boolean;
}

export function StreakHistoryList({ rows }: { rows: StreakHistoryRow[] }) {
  return (
    <Box marginTop="s10">
      <Text variant="title" accessibilityRole="header">
        Histórico de sequências
      </Text>
      {rows.length === 0 ? (
        <Text variant="caption" marginTop="s1">
          Quando você completar 2 dias seguidos, a sequência aparece aqui.
        </Text>
      ) : (
        <Box marginTop="s2">
          {rows.map((row) => (
            <Box
              key={row.key}
              paddingVertical="s3"
              borderBottomWidth={1}
              borderBottomColor="line"
              style={{ gap: 6 }}
            >
              <Box
                flexDirection="row"
                alignItems="baseline"
                justifyContent="space-between"
                gap="s3"
              >
                <Box>
                  <Text variant="numeral">{row.title}</Text>
                  <Text variant="caption">{row.range}</Text>
                </Box>
                <Text variant="label" color={row.isRecord ? "orangeInk" : "inkMuted"}>
                  {row.tag}
                </Text>
              </Box>
              <Box height={4} borderRadius="full" backgroundColor="track" overflow="hidden">
                <Box
                  height="100%"
                  backgroundColor={row.isRecord ? "orange" : "lineStrong"}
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
