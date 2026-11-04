import { Box, Text } from "@/theme/components";

interface UsageRow {
  label: string;
  value: string;
  ratio: number;
  highlighted: boolean;
}

interface UsageRowsProps {
  rows: UsageRow[];
  labelWidth?: number;
}

export function UsageRows({ rows, labelWidth = 60 }: UsageRowsProps) {
  return (
    <Box gap="s4" marginTop="s5">
      {rows.map((row) => (
        <Box key={row.label} flexDirection="row" alignItems="center" gap="s4">
          <Box width={labelWidth}>
            <Text variant="numeral" numberOfLines={1}>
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
          <Box minWidth={60} alignItems="flex-end">
            <Text variant="caption" fontSize={15}>
              {row.value}
            </Text>
          </Box>
        </Box>
      ))}
    </Box>
  );
}
