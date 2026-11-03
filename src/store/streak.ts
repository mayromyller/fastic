// Chave do dia no fuso local (YYYY-MM-DD), a mesma base do agrupamento por mês.
export function localDayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Dias seguidos, de hoje para trás, em que a meta foi batida. Um dia sem sessão quebra a
// sequência, exceto hoje: enquanto não houver sessão encerrada hoje, a contagem parte de ontem.
export function calculateStreak(metGoalByDay: Record<string, boolean>, now = Date.now()): number {
  const cursor = new Date(now);
  // Meio-dia evita pular ou repetir um dia na troca de horário de verão.
  cursor.setHours(12, 0, 0, 0);
  if (!(localDayKey(cursor.getTime()) in metGoalByDay)) cursor.setDate(cursor.getDate() - 1);

  let streak = 0;
  while (metGoalByDay[localDayKey(cursor.getTime())]) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
