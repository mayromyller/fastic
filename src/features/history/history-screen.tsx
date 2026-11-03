import { useEffect, useMemo, useState } from "react";
import { FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Box, Text } from "../../theme/components";
import { TopBar } from "../../components/top-bar";
import { formatDayBadge, formatDuration, formatGoalStatus, MONTHS_LONG } from "../../utils/format";
import { HistorySummary } from "./history-summary";
import { MonthSheet } from "./month-sheet";
import { PeriodSelector } from "./period-selector";
import { SessionListItem } from "./session-list-item";
import { useFastingHistory } from "./use-fasting-history";
import { YearSheet } from "./year-sheet";

const monthKeyOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

// Mês atual se o ano tiver sessões nele; senão, o mais recente do ano.
function pickMonth(monthsOfYear: string[], year: string): string {
  const current = monthKeyOf(new Date());
  if (current.startsWith(year) && monthsOfYear.includes(current)) return current;
  return monthsOfYear[0] ?? (current.startsWith(year) ? current : `${year}-01`);
}

export function HistoryScreen() {
  const router = useRouter();
  const { currentStreak, sessionsByMonth, protocols } = useFastingHistory();

  const [selectedYear, setSelectedYear] = useState(() => String(new Date().getFullYear()));
  const [monthSheetVisible, setMonthSheetVisible] = useState(false);
  const [yearSheetVisible, setYearSheetVisible] = useState(false);

  const availableYears = useMemo(() => {
    const years = new Set(Object.keys(sessionsByMonth).map((key) => key.split("-")[0]));
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [sessionsByMonth]);

  const monthsOfYear = useMemo(
    () =>
      Object.keys(sessionsByMonth)
        .filter((key) => key.startsWith(selectedYear))
        .sort((a, b) => b.localeCompare(a)),
    [sessionsByMonth, selectedYear],
  );

  const [selectedMonth, setSelectedMonth] = useState(() => pickMonth(monthsOfYear, selectedYear));

  useEffect(() => {
    if (!monthsOfYear.includes(selectedMonth)) {
      setSelectedMonth(pickMonth(monthsOfYear, selectedYear));
    }
  }, [monthsOfYear, selectedMonth, selectedYear]);

  const monthSessions = useMemo(
    () => [...(sessionsByMonth[selectedMonth] || [])].sort((a, b) => b.startedAt - a.startedAt),
    [sessionsByMonth, selectedMonth],
  );

  const monthTotal = useMemo(
    () => monthSessions.filter((s) => s.status === "completed").length,
    [monthSessions],
  );

  const monthName = MONTHS_LONG[parseInt(selectedMonth.split("-")[1], 10) - 1];

  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
      <Box flex={1} backgroundColor="ground">
        <TopBar title="Histórico" onBack={() => router.back()} />
        <FlatList
          data={monthSessions}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingTop: 16, paddingHorizontal: 20, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <>
              <HistorySummary totalFasts={monthTotal} currentStreak={currentStreak} />
              <PeriodSelector
                monthName={monthName}
                year={selectedYear}
                onOpenMonth={() => setMonthSheetVisible(true)}
                onOpenYear={() => setYearSheetVisible(true)}
              />
              <Box height={16} />
            </>
          }
          renderItem={({ item }) => {
            const protocol = protocols[item.protocolId] as any;
            const actualMs = item.actualDurationMs ?? 0;
            const isInterrupted = item.status === "interrupted";
            const metGoal = actualMs >= item.targetDurationMs;
            const badge = formatDayBadge(item.startedAt);
            return (
              <SessionListItem
                day={badge.day}
                dayCaption={badge.caption}
                protocolLabel={protocol?.label || "16:8"}
                duration={formatDuration(actualMs)}
                statusText={
                  isInterrupted ? "Interrompido" : formatGoalStatus(actualMs, item.targetDurationMs)
                }
                tone={isInterrupted ? "interrupted" : metGoal ? "met" : "below"}
              />
            );
          }}
          ListEmptyComponent={
            <Box paddingVertical="s12" gap="s1">
              <Text variant="bodyStrong">Nenhuma sessão neste mês</Text>
              <Text variant="caption">Escolha outro mês ou ano acima.</Text>
            </Box>
          }
        />
      </Box>

      <MonthSheet
        visible={monthSheetVisible}
        year={selectedYear}
        months={monthsOfYear}
        selectedMonth={selectedMonth}
        onSelect={(key) => {
          setSelectedMonth(key);
          setMonthSheetVisible(false);
        }}
        onDismiss={() => setMonthSheetVisible(false)}
      />
      <YearSheet
        visible={yearSheetVisible}
        years={availableYears}
        selectedYear={selectedYear}
        onSelect={(year) => {
          setSelectedYear(year);
          setYearSheetVisible(false);
        }}
        onDismiss={() => setYearSheetVisible(false)}
      />
    </SafeAreaView>
  );
}
