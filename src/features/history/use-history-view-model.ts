import { useEffect, useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { useProtocolFindAll } from "@/features/protocols/use-protocol-find-all";
import { formatDayBadge, formatDuration, formatGoalStatus, MONTHS_LONG } from "@/utils/format";
import { useFastingHistory } from "./use-fasting-history";

const monthKeyOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

// Mês atual se o ano tiver sessões nele; senão, o mais recente do ano.
function pickMonth(monthsOfYear: string[], year: string): string {
  const current = monthKeyOf(new Date());
  if (current.startsWith(year) && monthsOfYear.includes(current)) return current;
  return monthsOfYear[0] ?? (current.startsWith(year) ? current : `${year}-01`);
}

export function useHistoryViewModel() {
  const router = useRouter();
  const { currentStreak, sessionsByMonth } = useFastingHistory();
  const protocols = useProtocolFindAll();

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

  // Sem memo: "hoje" e "ontem" dependem da data atual, como no renderItem de antes.
  const rows = monthSessions.map((item) => {
    const protocol = protocols.find((candidate) => candidate.id === item.protocolId);
    const actualMs = item.actualDurationMs ?? 0;
    const isInterrupted = item.status === "interrupted";
    const metGoal = actualMs >= item.targetDurationMs;
    const badge = formatDayBadge(item.startedAt);
    return {
      id: item.id,
      day: badge.day,
      dayCaption: badge.caption,
      protocolLabel: protocol?.label || "16:8",
      duration: formatDuration(actualMs),
      statusText: isInterrupted
        ? "Interrompido"
        : formatGoalStatus(actualMs, item.targetDurationMs),
      tone: isInterrupted
        ? ("interrupted" as const)
        : metGoal
          ? ("met" as const)
          : ("below" as const),
    };
  });

  return {
    goBack: () => router.back(),
    monthTotal,
    currentStreak,
    monthName: MONTHS_LONG[parseInt(selectedMonth.split("-")[1], 10) - 1],
    selectedYear,
    selectedMonth,
    monthsOfYear,
    availableYears,
    rows,
    monthSheet: {
      visible: monthSheetVisible,
      open: () => setMonthSheetVisible(true),
      close: () => setMonthSheetVisible(false),
      select: (key: string) => {
        setSelectedMonth(key);
        setMonthSheetVisible(false);
      },
    },
    yearSheet: {
      visible: yearSheetVisible,
      open: () => setYearSheetVisible(true),
      close: () => setYearSheetVisible(false),
      select: (year: string) => {
        setSelectedYear(year);
        setYearSheetVisible(false);
      },
    },
  };
}
