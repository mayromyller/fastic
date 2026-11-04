import { Redirect } from "expo-router";
import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CalendarCheck, ChartColumn, Flame } from "lucide-react-native";
import { DaysGrid } from "@/components/screens/home/days-grid";
import { HomeHeader } from "@/components/screens/home/home-header";
import { NowBlock } from "@/components/screens/home/now-block";
import { SparkBars } from "@/components/screens/home/spark-bars";
import { SummaryCard } from "@/components/screens/home/summary-card";
import { WeekBars } from "@/components/screens/home/week-bars";
import { Button } from "@/components/ui/button";
import { Dock } from "@/components/ui/dock";
import { useHomeViewModel } from "@/features/home/use-home-view-model";
import { Box, Text } from "@/theme/components";

export default function HomeScreen() {
  const vm = useHomeViewModel();

  if (vm.welcomeRoute) return <Redirect href={vm.welcomeRoute} />;

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
      <Box flex={1} backgroundColor="ground">
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingTop: 12, paddingHorizontal: 20, paddingBottom: 12 }}
          showsVerticalScrollIndicator={false}
        >
          <HomeHeader greeting={vm.greeting} onOpenPreferences={vm.openPreferences} />
          <NowBlock {...vm.hero} />
          <Text variant="label" color="inkMuted" marginTop="s5">
            Seu resumo
          </Text>
          <Box gap="s2" marginTop="s2">
            <SummaryCard
              icon={Flame}
              iconColor="orangeInk"
              iconBackground="orangeTint"
              title="Sequência"
              accessibilityLabel="Abrir sequência"
              value={vm.streakCard.value}
              unit={vm.streakCard.unit}
              caption={vm.streakCard.caption}
              onPress={vm.openStreak}
            >
              <WeekBars days={vm.streakCard.days} />
            </SummaryCard>
            <SummaryCard
              icon={CalendarCheck}
              iconColor="ink"
              iconBackground="surfaceRaised"
              title="Histórico"
              accessibilityLabel="Abrir histórico"
              value={vm.historyCard.value}
              unit={vm.historyCard.unit}
              caption={vm.historyCard.caption}
              onPress={vm.openHistory}
            >
              <DaysGrid days={vm.historyCard.days} />
            </SummaryCard>
            <SummaryCard
              icon={ChartColumn}
              iconColor="ink"
              iconBackground="surfaceRaised"
              title="Métricas"
              accessibilityLabel="Abrir métricas"
              value={vm.metricsCard.value}
              unit="dias"
              caption={vm.metricsCard.caption}
              onPress={vm.openMetrics}
            >
              <SparkBars bars={vm.metricsCard.bars} />
            </SummaryCard>
          </Box>
        </ScrollView>
        <Dock divider>
          <Button label={vm.ctaLabel} onPress={vm.pressCta} block />
        </Dock>
      </Box>
    </SafeAreaView>
  );
}
