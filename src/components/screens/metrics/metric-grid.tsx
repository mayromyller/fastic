import { Box, Text } from "@/theme/components";

function Metric({ value, unit, label }: { value: string; unit?: string; label: string }) {
  return (
    <Box flex={1}>
      <Box flexDirection="row" alignItems="baseline" gap="s1">
        <Text variant="numeralLg">{value}</Text>
        {unit !== undefined && (
          <Text variant="bodyStrong" color="inkMuted">
            {unit}
          </Text>
        )}
      </Box>
      <Text variant="caption" style={{ marginTop: 2 }}>
        {label}
      </Text>
    </Box>
  );
}

interface MetricGridProps {
  fasts: string;
  fastsLabel: string;
  hours: string;
  averageValue: string;
  averageUnit: string;
  goalPercent: string;
}

export function MetricGrid({
  fasts,
  fastsLabel,
  hours,
  averageValue,
  averageUnit,
  goalPercent,
}: MetricGridProps) {
  return (
    <Box marginTop="s6" borderTopWidth={1} borderTopColor="line">
      <Box
        flexDirection="row"
        borderBottomWidth={1}
        borderBottomColor="line"
        style={{ paddingVertical: 15 }}
      >
        <Metric value={fasts} label={fastsLabel} />
        <Metric value={hours} unit="h" label="Em jejum" />
      </Box>
      <Box
        flexDirection="row"
        borderBottomWidth={1}
        borderBottomColor="line"
        style={{ paddingVertical: 15 }}
      >
        <Metric value={averageValue} unit={averageUnit} label="Média por jejum" />
        <Metric value={goalPercent} unit="%" label="Com meta atingida" />
      </Box>
    </Box>
  );
}
