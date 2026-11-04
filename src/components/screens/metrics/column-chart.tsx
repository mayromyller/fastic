import { Box, Text } from "@/theme/components";

const MAX_HEIGHT = 80;
const EMPTY_HEIGHT = 2;

interface ColumnChartProps {
  columns: { key: string; label: string; value: string; ratio: number; highlighted: boolean }[];
}

export function ColumnChart({ columns }: ColumnChartProps) {
  return (
    <Box flexDirection="row" alignItems="flex-end" gap="s2" marginTop="s5">
      {columns.map((column) => (
        <Box key={column.key} flex={1} alignItems="center">
          {column.value !== "" && (
            <Text variant="label" color={column.highlighted ? "orangeInk" : "ink"}>
              {column.value}
            </Text>
          )}
          <Box
            alignSelf="stretch"
            marginTop="s2"
            height={column.ratio ? column.ratio * MAX_HEIGHT : EMPTY_HEIGHT}
            backgroundColor={column.highlighted ? "orange" : column.ratio ? "lineStrong" : "track"}
            style={{
              borderTopLeftRadius: 6,
              borderTopRightRadius: 6,
              borderBottomLeftRadius: 2,
              borderBottomRightRadius: 2,
            }}
          />
          <Text variant="caption" fontSize={12} lineHeight={16} marginTop="s2">
            {column.label}
          </Text>
        </Box>
      ))}
    </Box>
  );
}
