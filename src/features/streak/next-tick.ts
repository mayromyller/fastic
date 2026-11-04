export function nextTick(now: number, goalAt: number | null): number {
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const nextMidnight = midnight.getTime();
  return goalAt !== null && goalAt > now ? Math.min(nextMidnight, goalAt) : nextMidnight;
}
