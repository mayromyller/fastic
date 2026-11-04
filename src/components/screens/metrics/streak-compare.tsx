import { Box, Text } from "@/theme/components";
import type { ColorKey } from "@/theme/theme";

interface StreakCompareRowProps {
  label: string;
  value: string;
  ratio: number;
  color: ColorKey;
}

function StreakCompareRow({ label, value, ratio, color }: StreakCompareRowProps) {
  return (
    <Box flexDirection="row" alignItems="center" gap="s3">
      <Box width={64}>
        <Text variant="caption">{label}</Text>
      </Box>
      <Box flex={1} height={24} borderRadius="sm" backgroundColor="track" overflow="hidden">
        <Box
          height="100%"
          borderRadius="sm"
          backgroundColor={color}
          style={{ width: `${ratio * 100}%` }}
        />
      </Box>
      <Box width={72} alignItems="flex-end">
        <Text variant="metricLabel" numberOfLines={1}>
          {value}
        </Text>
      </Box>
    </Box>
  );
}

interface StreakCompareProps {
  current: { value: string; ratio: number };
  record: { value: string; ratio: number };
}

export function StreakCompare({ current, record }: StreakCompareProps) {
  return (
    <Box gap="s3" marginTop="s4">
      <StreakCompareRow label="Atual" {...current} color="orange" />
      <StreakCompareRow label="Recorde" {...record} color="ink" />
    </Box>
  );
}
