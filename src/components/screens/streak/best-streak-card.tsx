import { Box, Text } from "@/theme/components";
import { SegmentBar } from "./segment-bar";

interface BestStreakCardProps {
  value: string;
  unit: string;
  range: string;
  message: string;
  filled: number;
  total: number;
}

export function BestStreakCard({
  value,
  unit,
  range,
  message,
  filled,
  total,
}: BestStreakCardProps) {
  return (
    <Box marginTop="s8" padding="s4" borderRadius="md" backgroundColor="orangeTint">
      <Text variant="bannerTitle" color="orangeInk">
        Melhor sequência
      </Text>
      <Box flexDirection="row" alignItems="baseline" marginTop="s1" gap="s2">
        <Text variant="timer" numberOfLines={1} adjustsFontSizeToFit flexShrink={1}>
          {value}
        </Text>
        <Text variant="body" color="inkMuted">
          {unit}
        </Text>
        <Box flex={1} alignItems="flex-end">
          <Text variant="caption" numberOfLines={1}>
            {range}
          </Text>
        </Box>
      </Box>
      <Box marginTop="s3" marginBottom="s2">
        <SegmentBar filled={filled} total={total} />
      </Box>
      <Text variant="bodyStrong" fontSize={15} lineHeight={20}>
        {message}
      </Text>
    </Box>
  );
}
