import { useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { useCurrentTime } from "@/features/fasting/use-current-time";
import { useSessionFindAll } from "@/features/fasting/use-session-find-all";
import { useSettingsGet } from "@/features/settings/use-settings-get";
import { dayUnit } from "@/features/streak/streak";
import { MONTHS_LONG } from "@/utils/format";
import {
  dayTitle,
  daySessions,
  defaultDay,
  emptyDayText,
  monthFasts,
  monthStreak,
} from "./history-day";
import { toHistoryRow } from "./history-row";
import {
  monthCalendar,
  monthForYear,
  monthIndexOf,
  monthNavigation,
  monthOfMonth,
  sessionMonths,
  yearOfMonth,
} from "./month-calendar";

export function useHistoryViewModel() {
  const router = useRouter();
  const sessions = useSessionFindAll();
  const { weekStartsOn } = useSettingsGet();
  const now = useCurrentTime({ goalAt: null, everyMinute: false });

  const [monthIndex, setMonthIndex] = useState(() => monthIndexOf(now));
  const [pickedDay, setPickedDay] = useState<number | null>(null);
  const [monthSheetVisible, setMonthSheetVisible] = useState(false);
  const [yearSheetVisible, setYearSheetVisible] = useState(false);

  const months = useMemo(() => sessionMonths(sessions), [sessions]);
  const year = yearOfMonth(monthIndex);
  const streak = monthStreak(sessions, monthIndex, now);
  const calendar = monthCalendar(sessions, monthIndex, weekStartsOn, now);
  const navigation = monthNavigation(sessions, monthIndex, now);

  const showMonth = (next: number) => {
    setMonthIndex(next);
    setPickedDay(null);
  };

  const day = pickedDay ?? defaultDay(sessions, monthIndex, now);
  const listed = day === null ? [] : daySessions(sessions, day);

  return {
    goBack: () => router.back(),
    openStreak: () => router.push("/streak"),
    total: String(monthFasts(sessions, monthIndex)),
    streakValue: String(streak.value),
    streakUnit: dayUnit(streak.value),
    streakLabel: streak.label,
    monthName: MONTHS_LONG[monthOfMonth(monthIndex)],
    year: String(year),
    calendarSummary: calendar.summary,
    weekdays: calendar.weekdays,
    weeks: calendar.weeks,
    canGoBack: navigation.canGoBack,
    canGoForward: navigation.canGoForward,
    previousMonth: () => showMonth(monthIndex - 1),
    nextMonth: () => showMonth(monthIndex + 1),
    selectedDay: day,
    pressDay: setPickedDay,
    dayHeading: day === null ? null : dayTitle(day, listed.length, now),
    emptyDay: day !== null && listed.length === 0 ? emptyDayText(day, now) : null,
    isMonthEmpty: calendar.isEmpty,
    rows: listed.map((session) => toHistoryRow(session, now)),
    monthSheet: {
      visible: monthSheetVisible,
      year: String(year),
      options: months
        .filter((month) => yearOfMonth(month) === year)
        .map((month) => ({ key: String(month), label: MONTHS_LONG[monthOfMonth(month)] })),
      selectedKey: String(monthIndex),
      open: () => setMonthSheetVisible(true),
      close: () => setMonthSheetVisible(false),
      select: (key: string) => {
        showMonth(Number(key));
        setMonthSheetVisible(false);
      },
    },
    yearSheet: {
      visible: yearSheetVisible,
      years: [...new Set(months.map((month) => String(yearOfMonth(month))))],
      selectedYear: String(year),
      open: () => setYearSheetVisible(true),
      close: () => setYearSheetVisible(false),
      select: (key: string) => {
        showMonth(monthForYear(months, Number(key), now));
        setYearSheetVisible(false);
      },
    },
  };
}
