import { Box, Text } from "@/theme/components";
import { palette } from "@/theme/theme";
import type { BarState } from "@/features/metrics/metrics";

const CHART_HEIGHT = 168;
const EMPTY_BAR_HEIGHT = 2;

interface HoursChartProps {
  bars: { key: string; ratio: number; state: BarState }[];
  axis: { text: string; position: number }[];
  scale: { top: string; lines: { label: string; ratio: number }[] };
  legend: { goal: string; partial: string };
  goalLine: { ratio: number; label: string } | null;
}

function GridLine({ ratio, label }: { ratio: number; label: string }) {
  return (
    <Box
      position="absolute"
      left={0}
      right={0}
      height={1}
      backgroundColor="line"
      style={{ bottom: ratio * CHART_HEIGHT }}
    >
      <Box position="absolute" right={0} bottom={2}>
        <Text variant="caption" fontSize={12} lineHeight={16}>
          {label}
        </Text>
      </Box>
    </Box>
  );
}

function DashedLine({ ratio }: { ratio: number }) {
  return (
    <Box
      position="absolute"
      left={0}
      right={0}
      height={0}
      borderTopWidth={1}
      style={{
        bottom: ratio * CHART_HEIGHT,
        borderStyle: "dashed",
        borderTopColor: palette.lineStrong,
      }}
    />
  );
}

function LegendSwatch({ label, filled }: { label: string; filled: boolean }) {
  return (
    <Box flexDirection="row" alignItems="center" style={{ gap: 6 }}>
      <Box
        width={12}
        height={12}
        backgroundColor={filled ? "orange" : "orangeTint"}
        borderWidth={filled ? 0 : 1.5}
        borderColor="orange"
        style={{ borderRadius: 3 }}
      />
      <Text variant="caption">{label}</Text>
    </Box>
  );
}

export function HoursChart({ bars, axis, scale, legend, goalLine }: HoursChartProps) {
  return (
    <Box marginTop="s5">
      <Box height={CHART_HEIGHT}>
        <GridLine ratio={1} label={scale.top} />
        {scale.lines.map((line) => (
          <GridLine key={line.label} ratio={line.ratio} label={line.label} />
        ))}
        {goalLine && <DashedLine ratio={goalLine.ratio} />}
        <Box
          position="absolute"
          left={0}
          right={0}
          bottom={0}
          top={0}
          flexDirection="row"
          alignItems="flex-end"
          style={{ gap: bars.length > 12 ? 2 : 6 }}
        >
          {bars.map((bar) => (
            <Box
              key={bar.key}
              flex={1}
              height={bar.state === "empty" ? EMPTY_BAR_HEIGHT : bar.ratio * CHART_HEIGHT}
              backgroundColor={
                bar.state === "goal" ? "orange" : bar.state === "partial" ? "orangeTint" : "track"
              }
              borderWidth={bar.state === "partial" ? 1 : 0}
              borderColor="orange"
              style={{ borderTopLeftRadius: 3, borderTopRightRadius: 3 }}
            />
          ))}
        </Box>
      </Box>
      <Box height={20} marginTop="s2">
        {axis.map((label) => (
          <Box
            key={`${label.text}-${label.position}`}
            position="absolute"
            width={28}
            alignItems="center"
            style={{ left: `${label.position * 100}%`, marginLeft: -14 }}
          >
            <Text variant="caption" fontSize={12} lineHeight={16}>
              {label.text}
            </Text>
          </Box>
        ))}
      </Box>
      <Box flexDirection="row" alignItems="center" gap="s4" marginTop="s3" flexWrap="wrap">
        <LegendSwatch label={legend.goal} filled />
        <LegendSwatch label={legend.partial} filled={false} />
        {goalLine && (
          <Box flexDirection="row" alignItems="center" style={{ gap: 6 }}>
            <Box
              width={16}
              height={0}
              borderTopWidth={1}
              style={{ borderStyle: "dashed", borderTopColor: palette.lineStrong }}
            />
            <Text variant="caption">{goalLine.label}</Text>
          </Box>
        )}
      </Box>
    </Box>
  );
}
