import { Box, Text } from "@/theme/components";
import { fonts } from "@/theme/theme";

interface ColumnChartProps {
  columns: { key: string; label: string; value: string; ratio: number; highlighted: boolean }[];
  height: number;
  gap: number;
}

export function ColumnChart({ columns, height, gap }: ColumnChartProps) {
  return (
    <Box flexDirection="row" alignItems="flex-end" marginTop="s4" style={{ gap }}>
      {columns.map((column) => (
        <Box key={column.key} flex={1} alignItems="center">
          {column.value !== "" && (
            <Text
              variant="caption"
              fontFamily={fonts.semiBold}
              fontSize={12}
              lineHeight={16}
              color={column.highlighted ? "orangeInk" : "inkMuted"}
              marginBottom="s1"
            >
              {column.value}
            </Text>
          )}
          <Box alignSelf="stretch" justifyContent="flex-end" style={{ height }}>
            <Box
              height={column.ratio * height}
              borderRadius="sm"
              backgroundColor={column.highlighted ? "orange" : "lineStrong"}
            />
          </Box>
          <Text variant="caption" fontSize={12} lineHeight={16} style={{ marginTop: 6 }}>
            {column.label}
          </Text>
        </Box>
      ))}
    </Box>
  );
}
