import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HistorySummary } from "@/components/screens/history/history-summary";
import { MonthSheet } from "@/components/screens/history/month-sheet";
import { PeriodSelector } from "@/components/screens/history/period-selector";
import { SessionListItem } from "@/components/screens/history/session-list-item";
import { YearSheet } from "@/components/screens/history/year-sheet";
import { TopBar } from "@/components/ui/top-bar";
import { useHistoryViewModel } from "@/features/history/use-history-view-model";
import { Box, Text } from "@/theme/components";

export default function HistoryScreen() {
  const vm = useHistoryViewModel();

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
      <Box flex={1} backgroundColor="ground">
        <TopBar title="Histórico" onBack={vm.goBack} />
        <FlatList
          data={vm.rows}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingTop: 16, paddingHorizontal: 20, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <>
              <HistorySummary totalFasts={vm.monthTotal} currentStreak={vm.currentStreak} />
              <PeriodSelector
                monthName={vm.monthName}
                year={vm.selectedYear}
                onOpenMonth={vm.monthSheet.open}
                onOpenYear={vm.yearSheet.open}
              />
              <Box height={16} />
            </>
          }
          renderItem={({ item }) => <SessionListItem {...item} />}
          ListEmptyComponent={
            <Box paddingVertical="s12" gap="s1">
              <Text variant="bodyStrong">Nenhuma sessão neste mês</Text>
              <Text variant="caption">Escolha outro mês ou ano acima.</Text>
            </Box>
          }
        />
      </Box>

      <MonthSheet
        visible={vm.monthSheet.visible}
        year={vm.selectedYear}
        months={vm.monthsOfYear}
        selectedMonth={vm.selectedMonth}
        onSelect={vm.monthSheet.select}
        onDismiss={vm.monthSheet.close}
      />
      <YearSheet
        visible={vm.yearSheet.visible}
        years={vm.availableYears}
        selectedYear={vm.selectedYear}
        onSelect={vm.yearSheet.select}
        onDismiss={vm.yearSheet.close}
      />
    </SafeAreaView>
  );
}
