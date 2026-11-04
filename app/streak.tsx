import { ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BestStreakCard } from "@/components/screens/streak/best-streak-card";
import { HowItWorks } from "@/components/screens/streak/how-it-works";
import { MilestoneList } from "@/components/screens/streak/milestone-list";
import { StreakHero } from "@/components/screens/streak/streak-hero";
import { StreakHistoryList } from "@/components/screens/streak/streak-history-list";
import { WeekStrip } from "@/components/screens/streak/week-strip";
import { Button } from "@/components/ui/button";
import { Dock } from "@/components/ui/dock";
import { TopBar } from "@/components/ui/top-bar";
import { useStreakViewModel } from "@/features/streak/use-streak-view-model";
import { Box, Text } from "@/theme/components";

export default function StreakScreen() {
  const vm = useStreakViewModel();

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
      <Box flex={1} backgroundColor="ground">
        <TopBar title="Sequência" onBack={vm.goBack} />
        <ScrollView
          contentContainerStyle={{ paddingTop: 10, paddingHorizontal: 20, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        >
          <StreakHero value={vm.value} unit={vm.unit} flame={vm.flame} />
          <Text variant="headline" style={{ marginTop: 18 }}>
            {vm.message.title}
          </Text>
          <Text variant="body" color="inkMuted" marginTop="s1">
            {vm.message.body}
          </Text>
          <WeekStrip days={vm.week} />
          {vm.best && <BestStreakCard {...vm.best} />}
          {vm.rules && <HowItWorks rules={vm.rules} />}
          <MilestoneList {...vm.milestones} current={Number(vm.value)} />
          <StreakHistoryList rows={vm.history} />
        </ScrollView>
        {vm.ctaLabel && (
          <Dock divider>
            <Button label={vm.ctaLabel} onPress={vm.pressCta} block />
          </Dock>
        )}
      </Box>
    </SafeAreaView>
  );
}
