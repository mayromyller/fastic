import { useMemo } from "react";
import { useTable } from "tinybase/ui-react";
import { calculateStreak, localDayKey } from "../../store/streak";
import type { SessionRow } from "../../store/schema";

export function useFastingHistory() {
  const sessions = useTable("sessions");
  const protocols = useTable("protocols");

  const currentStreak = useMemo(() => {
    // O dia conta se alguma sessão encerrada nele bateu a meta; interrompida nunca bate.
    const metGoalByDay: Record<string, boolean> = {};

    Object.values(sessions).forEach((s: any) => {
      if (s.status === "active") return;
      const day = localDayKey(s.startedAt);
      const metGoal = s.status === "completed" && s.actualDurationMs >= s.targetDurationMs;
      metGoalByDay[day] = metGoalByDay[day] || metGoal;
    });

    return calculateStreak(metGoalByDay);
  }, [sessions]);

  const sessionsByMonth = useMemo(() => {
    const grouped: Record<string, (SessionRow & { id: string })[]> = {};

    Object.entries(sessions).forEach(([id, s]: [string, any]) => {
      // Sessão em andamento ainda não é histórico: não cria mês no seletor.
      if (s.status === "active") return;
      const d = new Date(s.startedAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push({ id, ...s } as SessionRow & { id: string });
    });

    return grouped;
  }, [sessions]);

  return { currentStreak, sessionsByMonth, protocols };
}
