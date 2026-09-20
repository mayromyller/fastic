export function calculateStreak(
  sessionsByDayDesc: { date: string; metGoal: boolean }[],
): number {
  let streak = 0;
  for (const day of sessionsByDayDesc) {
    if (!day.metGoal) break;
    streak++;
  }
  return streak;
}
