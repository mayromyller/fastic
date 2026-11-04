import { Box, Text } from "@/theme/components";

interface UsageRow {
  label: string;
  value: string;
  ratio: number;
  highlighted: boolean;
}

export function UsageRows({ rows }: { rows: UsageRow[] }) {
  return (
    <Box gap="s3" marginTop="s4">
      {rows.map((row) => (
        <Box key={row.label} flexDirection="row" alignItems="center" gap="s3">
          <Box width={64}>
            <Text variant="metricLabel" numberOfLines={1}>
              {row.label}
            </Text>
          </Box>
          <Box flex={1} height={12} borderRadius="sm" backgroundColor="track" overflow="hidden">
            <Box
              height="100%"
              borderRadius="sm"
              backgroundColor={row.highlighted ? "orange" : "lineStrong"}
              style={{ width: `${row.ratio * 100}%` }}
            />
          </Box>
          <Box width={64} alignItems="flex-end">
            <Text variant="caption" numberOfLines={1}>
              {row.value}
            </Text>
          </Box>
        </Box>
      ))}
    </Box>
  );
}
