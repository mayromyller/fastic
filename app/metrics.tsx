import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ColumnChart } from "@/components/screens/metrics/column-chart";
import { HoursChart } from "@/components/screens/metrics/hours-chart";
import { MetricGrid } from "@/components/screens/metrics/metric-grid";
import { MetricSection } from "@/components/screens/metrics/metric-section";
import { StreakCompare } from "@/components/screens/metrics/streak-compare";
import { TrendChart } from "@/components/screens/metrics/trend-chart";
import { UsageRows } from "@/components/screens/metrics/usage-rows";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TopBar } from "@/components/ui/top-bar";
import { useMetricsViewModel } from "@/features/metrics/use-metrics-view-model";
import { Box, Text } from "@/theme/components";

export default function MetricsScreen() {
  const vm = useMetricsViewModel();

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
      <Box flex={1} backgroundColor="ground">
        <TopBar title="Métricas" onBack={vm.goBack} />
        <ScrollView
          contentContainerStyle={{ paddingTop: 8, paddingHorizontal: 20, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        >
          <SegmentedControl
            options={vm.periodOptions}
            value={vm.period}
            height={44}
            onSelect={vm.selectPeriod}
          />
          <MetricGrid {...vm.summary} />
          <MetricSection title={vm.hours.title} headline={vm.hours.headline}>
            <HoursChart
              bars={vm.hours.bars}
              axis={vm.hours.axis}
              scale={vm.hours.scale}
              legend={vm.hours.legend}
              goalLine={vm.goalLine}
            />
          </MetricSection>
          <MetricSection title="Duração média" headline={vm.trend.headline}>
            <TrendChart
              points={vm.trend.points}
              maxHours={vm.trend.maxHours}
              goalHours={vm.goalHours}
            />
          </MetricSection>
          <MetricSection title="Protocolos" headline={vm.protocols.headline}>
            <UsageRows rows={vm.protocols.rows} />
          </MetricSection>
          <MetricSection title="Dias da semana" headline={vm.weekdays.headline}>
            <ColumnChart columns={vm.weekdays.columns} height={80} gap={8} />
          </MetricSection>
          <MetricSection title="Horário de início" headline={vm.starts.headline}>
            <ColumnChart columns={vm.starts.columns} height={96} gap={6} />
          </MetricSection>
          <MetricSection title="Sequência" headline={vm.streak.headline}>
            <StreakCompare current={vm.streak.current} record={vm.streak.record} />
          </MetricSection>
          {vm.isEmpty && (
            <Text variant="body" color="inkMuted" marginTop="s6">
              Nenhum jejum neste período. Os gráficos aparecem depois do primeiro jejum.
            </Text>
          )}
        </ScrollView>
      </Box>
    </SafeAreaView>
  );
}
