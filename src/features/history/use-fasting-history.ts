import { useMemo } from "react";
import { useSessionFindAll } from "@/features/fasting/use-session-find-all";
import type { Session } from "@/features/fasting/session";
import { calculateStreak, localDayKey } from "./streak";

export function useFastingHistory() {
  const sessions = useSessionFindAll();

  const currentStreak = useMemo(() => {
    // O dia conta se alguma sessão encerrada nele bateu a meta; interrompida nunca bate.
    const metGoalByDay: Record<string, boolean> = {};

    sessions.forEach((s) => {
      if (s.status === "active") return;
      const day = localDayKey(s.startedAt);
      const metGoal = s.status === "completed" && (s.actualDurationMs ?? 0) >= s.targetDurationMs;
      metGoalByDay[day] = metGoalByDay[day] || metGoal;
    });

    return calculateStreak(metGoalByDay);
  }, [sessions]);

  const sessionsByMonth = useMemo(() => {
    const grouped: Record<string, Session[]> = {};

    sessions.forEach((s) => {
      // Sessão em andamento ainda não é histórico: não cria mês no seletor.
      if (s.status === "active") return;
      const d = new Date(s.startedAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(s);
    });

    return grouped;
  }, [sessions]);

  return { currentStreak, sessionsByMonth };
}
