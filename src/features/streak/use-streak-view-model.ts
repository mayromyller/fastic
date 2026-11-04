import { useRouter } from "expo-router";
import { useCurrentTime } from "@/features/fasting/use-current-time";
import { useSessionFindAll } from "@/features/fasting/use-session-find-all";
import { goalDays } from "./session-days";
import { lastSevenDays, streakRuns, streakSummary } from "./streak";
import {
  bestStreak,
  milestoneList,
  STREAK_RULES,
  streakCta,
  streakFlame,
  streakHistory,
  streakMessage,
} from "./streak-details";

export function useStreakViewModel() {
  const router = useRouter();
  const sessions = useSessionFindAll();
  const active = sessions.find((session) => session.status === "active") ?? null;
  const now = useCurrentTime({
    goalAt: active ? active.startedAt + active.targetDurationMs : null,
    everyMinute: true,
  });

  const summary = streakSummary(sessions, now);
  const runs = streakRuns(goalDays(sessions));
  const cta = streakCta(summary.doneToday, active);

  return {
    goBack: () => router.back(),
    value: String(summary.current),
    unit: summary.current === 1 ? "dia seguido" : "dias seguidos",
    flame: streakFlame(summary.current),
    message: streakMessage(summary, runs, now),
    week: lastSevenDays(sessions, now),
    best: bestStreak(summary, runs),
    rules: summary.hasRuns ? null : STREAK_RULES,
    milestones: milestoneList(runs, summary.current),
    history: streakHistory(runs, summary.current),
    ctaLabel: cta?.label ?? null,
    pressCta: () => {
      if (cta) router.push(cta.href);
    },
  };
}
