import { useMemo } from "react";
import { useSessionFindAll } from "@/features/fasting/use-session-find-all";
import type { Session } from "@/features/fasting/session";
import { currentStreak as calculateCurrentStreak } from "@/features/streak/streak";

export function useFastingHistory() {
  const sessions = useSessionFindAll();

  const currentStreak = useMemo(() => calculateCurrentStreak(sessions, Date.now()), [sessions]);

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
