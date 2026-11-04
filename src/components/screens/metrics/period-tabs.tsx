import { Pressable } from "react-native";
import type { MetricsPeriod } from "@/features/metrics/metrics";
import { Box, Text } from "@/theme/components";

const tabs: { key: MetricsPeriod; label: string }[] = [
  { key: "days", label: "30 dias" },
  { key: "months", label: "12 meses" },
];

interface PeriodTabsProps {
  period: MetricsPeriod;
  onSelect: (period: MetricsPeriod) => void;
}

export function PeriodTabs({ period, onSelect }: PeriodTabsProps) {
  return (
    <Box
      flexDirection="row"
      padding="s1"
      gap="s1"
      borderRadius="md"
      backgroundColor="surfaceRaised"
      accessibilityRole="tablist"
    >
      {tabs.map((tab) => {
        const selected = tab.key === period;
        return (
          <Pressable
            key={tab.key}
            style={{ flex: 1 }}
            onPress={() => onSelect(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
          >
            <Box
              height={44}
              borderRadius="sm"
              borderWidth={selected ? 1 : 0}
              borderColor="line"
              backgroundColor={selected ? "surface" : "transparent"}
              alignItems="center"
              justifyContent="center"
            >
              <Text variant="bodyStrong" color={selected ? "ink" : "inkMuted"}>
                {tab.label}
              </Text>
            </Box>
          </Pressable>
        );
      })}
    </Box>
  );
}
