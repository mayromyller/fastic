import { useMemo } from 'react';
import { useTable } from 'tinybase/ui-react';
import { calculateStreak } from '../../store/streak';
import type { SessionRow } from '../../store/schema';

export function useFastingHistory() {
  const sessions = useTable('sessions');
  const protocols = useTable('protocols');

  const totalFasts = useMemo(() => {
    return Object.values(sessions).filter(
      (s: any) => s.status === 'completed'
    ).length;
  }, [sessions]);

  const currentStreak = useMemo(() => {
    const byDay: Record<string, { date: string; metGoal: boolean }> = {};

    Object.values(sessions).forEach((s: any) => {
      if (s.status !== 'completed') return;
      const date = new Date(s.startedAt).toISOString().split('T')[0];
      const pct = (s.actualDurationMs as number) / (s.targetDurationMs as number);
      byDay[date] = { date, metGoal: pct >= 1 };
    });

    const sorted = Object.values(byDay).sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    return calculateStreak(sorted);
  }, [sessions]);

  const sessionsByMonth = useMemo(() => {
    const grouped: Record<string, (SessionRow & { id: string })[]> = {};

    Object.entries(sessions).forEach(([id, s]: [string, any]) => {
      // Sessão em andamento ainda não é histórico: não cria mês no seletor.
      if (s.status === 'active') return;
      const d = new Date(s.startedAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push({ id, ...s } as SessionRow & { id: string });
    });

    return grouped;
  }, [sessions]);

  return { totalFasts, currentStreak, sessionsByMonth, protocols };
}
