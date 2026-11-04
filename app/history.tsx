import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HistorySummary } from "@/components/screens/history/history-summary";
import { MonthCalendar } from "@/components/screens/history/month-calendar";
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
              <HistorySummary
                total={vm.total}
                streakValue={vm.streakValue}
                streakUnit={vm.streakUnit}
                streakLabel={vm.streakLabel}
                onOpenStreak={vm.openStreak}
              />
              <PeriodSelector
                monthName={vm.monthName}
                year={vm.year}
                summary={vm.calendarSummary}
                canGoBack={vm.canGoBack}
                canGoForward={vm.canGoForward}
                onPrevious={vm.previousMonth}
                onNext={vm.nextMonth}
                onOpenMonth={vm.monthSheet.open}
                onOpenYear={vm.yearSheet.open}
              />
              <MonthCalendar
                weekdays={vm.weekdays}
                weeks={vm.weeks}
                selectedDay={vm.selectedDay}
                onPressDay={vm.pressDay}
              />
              {vm.dayHeading && (
                <Box
                  marginTop="s8"
                  paddingBottom="s2"
                  borderBottomWidth={1}
                  borderBottomColor="line"
                >
                  <Text variant="barTitle">{vm.dayHeading}</Text>
                </Box>
              )}
            </>
          }
          renderItem={({ item }) => <SessionListItem {...item} />}
          ListFooterComponent={
            <>
              {vm.emptyDay && (
                <Text variant="body" color="inkMuted" marginTop="s4">
                  {vm.emptyDay}
                </Text>
              )}
              {vm.isMonthEmpty && (
                <Box marginTop="s12" gap="s1">
                  <Text variant="bodyStrong">Nenhuma sessão neste mês</Text>
                  <Text variant="caption">Escolha outro mês ou ano acima.</Text>
                </Box>
              )}
            </>
          }
        />
      </Box>

      <MonthSheet
        visible={vm.monthSheet.visible}
        year={vm.monthSheet.year}
        options={vm.monthSheet.options}
        selectedKey={vm.monthSheet.selectedKey}
        onSelect={vm.monthSheet.select}
        onDismiss={vm.monthSheet.close}
      />
      <YearSheet
        visible={vm.yearSheet.visible}
        years={vm.yearSheet.years}
        selectedYear={vm.yearSheet.selectedYear}
        onSelect={vm.yearSheet.select}
        onDismiss={vm.yearSheet.close}
      />
    </SafeAreaView>
  );
}
