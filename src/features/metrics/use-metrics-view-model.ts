import { useState } from "react";
import { useRouter } from "expo-router";
import { useCurrentTime } from "@/features/fasting/use-current-time";
import { useSessionFindAll } from "@/features/fasting/use-session-find-all";
import { useProtocolFindById } from "@/features/protocols/use-protocol-find-by-id";
import { useSettingsGet } from "@/features/settings/use-settings-get";
import { dayUnit, streakSummary } from "@/features/streak/streak";
import {
  averageTrend,
  goalRatio,
  hoursByDay,
  hoursByMonth,
  metricsSummary,
  periodSessions,
  protocolUsage,
  startHours,
  streakInsight,
  weekdayGoals,
  type MetricsPeriod,
} from "./metrics";

const PERIOD_OPTIONS: { key: MetricsPeriod; label: string }[] = [
  { key: "days", label: "30 dias" },
  { key: "months", label: "12 meses" },
];

export function useMetricsViewModel() {
  const router = useRouter();
  const sessions = useSessionFindAll();
  const { defaultProtocolId, weekStartsOn } = useSettingsGet();
  const protocol = useProtocolFindById(defaultProtocolId);
  const now = useCurrentTime({ goalAt: null, everyMinute: false });
  const [period, setPeriod] = useState<MetricsPeriod>("days");

  const list = periodSessions(sessions, period, now);
  const summary = streakSummary(sessions, now);
  const streakScale = Math.max(1, summary.best);
  const fastHours = protocol?.fastHours ?? 0;

  return {
    goBack: () => router.back(),
    periodOptions: PERIOD_OPTIONS,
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
      headline: streakInsight(summary),
      current: {
        value: `${summary.current} ${dayUnit(summary.current)}`,
        ratio: Math.min(summary.current / streakScale, 1),
      },
      record: {
        value: `${summary.best} ${dayUnit(summary.best)}`,
        ratio: summary.best / streakScale,
      },
    },
    isEmpty: list.length === 0,
  };
}
