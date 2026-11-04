import { useRouter } from "expo-router";
import { useCurrentTime } from "@/features/fasting/use-current-time";
import { useSessionFindAll } from "@/features/fasting/use-session-find-all";
import { useSettingsGet } from "@/features/settings/use-settings-get";
import { welcomeRedirect } from "@/features/settings/welcome-gate";
import { lastSevenDays, streakCaption, streakSummary } from "@/features/streak/streak";
import {
  greeting,
  heroState,
  historyCard,
  homeCta,
  lastFourteenDays,
  metricsCard,
} from "./home-summary";

export function useHomeViewModel() {
  const router = useRouter();
  const { userName } = useSettingsGet();
  const sessions = useSessionFindAll();
  const active = sessions.find((session) => session.status === "active") ?? null;
  const now = useCurrentTime({
    goalAt: active ? active.startedAt + active.targetDurationMs : null,
    everyMinute: active !== null,
  });

  const streak = streakSummary(sessions, now);
  const cta = homeCta(active);

  return {
    welcomeRoute: welcomeRedirect(userName),
    greeting: greeting(userName ?? ""),
    hero: heroState(sessions, active, now),
    isFasting: active !== null,
    streakCard: {
      value: String(streak.current),
      unit: streak.current === 1 ? "dia seguido" : "dias seguidos",
      caption: streakCaption(streak),
      days: lastSevenDays(sessions, now),
    },
    historyCard: { ...historyCard(sessions, now), days: lastFourteenDays(sessions, now) },
    metricsCard: metricsCard(sessions, now),
    ctaLabel: cta.label,
    pressCta: () => router.push(cta.href),
    openHistory: () => router.push("/history"),
    openStreak: () => router.push("/streak"),
    openMetrics: () => router.push("/metrics"),
    openPreferences: () => router.push("/preferences"),
  };
}
