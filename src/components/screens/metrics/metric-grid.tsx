import { Box, Text } from "@/theme/components";

function Metric({ value, unit, label }: { value: string; unit?: string; label: string }) {
  return (
    <Box flex={1}>
      <Box flexDirection="row" alignItems="baseline" gap="s1">
        <Text variant="numeralLg">{value}</Text>
        {unit !== undefined && (
          <Text variant="barTitle" color="inkMuted">
            {unit}
          </Text>
        )}
      </Box>
      <Text variant="caption" fontSize={15} marginTop="s1">
        {label}
      </Text>
    </Box>
  );
}

interface MetricGridProps {
  fasts: string;
  hours: string;
  averageValue: string;
  averageUnit: string;
  goalPercent: string;
}

export function MetricGrid({
  fasts,
  hours,
  averageValue,
  averageUnit,
  goalPercent,
}: MetricGridProps) {
  return (
    <Box marginTop="s6" borderTopWidth={1} borderTopColor="line">
      <Box flexDirection="row" paddingVertical="s4" borderBottomWidth={1} borderBottomColor="line">
        <Metric value={fasts} label="Jejuns no período" />
        <Metric value={hours} unit="h" label="Em jejum" />
      </Box>
      <Box flexDirection="row" paddingVertical="s4" borderBottomWidth={1} borderBottomColor="line">
        <Metric value={averageValue} unit={averageUnit} label="Média por jejum" />
        <Metric value={goalPercent} unit="%" label="Com meta atingida" />
      </Box>
    </Box>
  );
}
