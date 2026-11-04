import { useState } from "react";
import { useRouter } from "expo-router";
import { useCurrentTime } from "@/features/fasting/use-current-time";
import { useSessionFindAll } from "@/features/fasting/use-session-find-all";
import { useProtocolFindById } from "@/features/protocols/use-protocol-find-by-id";
import { useSettingsGet } from "@/features/settings/use-settings-get";
import { goalDays } from "@/features/streak/session-days";
import { dayUnit, streakRuns, streakSummary } from "@/features/streak/streak";
import { bestStreak } from "@/features/streak/streak-details";
import {
  averageTrend,
  goalRatio,
  hoursByDay,
  hoursByMonth,
  metricsSummary,
  periodSessions,
  protocolUsage,
  startHours,
  weekdayGoals,
  type MetricsPeriod,
} from "./metrics";

export function useMetricsViewModel() {
  const router = useRouter();
  const sessions = useSessionFindAll();
  const { defaultProtocolId, weekStartsOn } = useSettingsGet();
  const protocol = useProtocolFindById(defaultProtocolId);
  const now = useCurrentTime({ goalAt: null, everyMinute: false });
  const [period, setPeriod] = useState<MetricsPeriod>("days");

  const list = periodSessions(sessions, period, now);
  const summary = streakSummary(sessions, now);
  const best = bestStreak(summary, streakRuns(goalDays(sessions)));
  const fastHours = protocol?.fastHours ?? 0;

  return {
    goBack: () => router.back(),
    period,
    selectPeriod: setPeriod,
    summary: metricsSummary(list),
    hours: period === "days" ? hoursByDay(sessions, now) : hoursByMonth(sessions, now),
    goalLine:
      period === "days" && fastHours
        ? { ratio: goalRatio(fastHours), label: `Meta ${protocol?.label} · ${fastHours} h` }
        : null,
    trend: averageTrend(sessions, now),
    goalHours: fastHours,
    protocols: protocolUsage(list),
    weekdays: weekdayGoals(sessions, period, weekStartsOn, now),
    starts: startHours(list),
    streak: {
      headline: best?.message ?? "Complete um jejum para começar uma sequência.",
      current: { value: `${summary.current} ${dayUnit(summary.current)}` },
      record: { value: `${summary.best} ${dayUnit(summary.best)}` },
      ratio: summary.best ? summary.current / summary.best : 0,
    },
    isEmpty: list.length === 0,
  };
}
