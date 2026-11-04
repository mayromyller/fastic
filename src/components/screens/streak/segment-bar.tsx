import { Box } from "@/theme/components";

const MAX_SEGMENTS = 30;

interface SegmentBarProps {
  filled: number;
  total: number;
  height?: number;
}

export function SegmentBar({ filled, total, height = 10 }: SegmentBarProps) {
  if (total > MAX_SEGMENTS) {
    return (
      <Box height={height} borderRadius="sm" backgroundColor="track" overflow="hidden">
        <Box
          height="100%"
          backgroundColor="orange"
          style={{ width: `${(Math.min(filled, total) / total) * 100}%` }}
        />
      </Box>
    );
  }

  return (
    <Box flexDirection="row" style={{ gap: 3 }} accessibilityElementsHidden>
      {Array.from({ length: total }, (_, index) => (
        <Box
          key={`segment-${index + 1}`}
          flex={1}
          height={height}
          borderRadius="sm"
          backgroundColor={index < filled ? "orange" : "track"}
        />
      ))}
    </Box>
  );
}
