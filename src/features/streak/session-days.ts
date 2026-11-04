import type { Session } from "@/features/fasting/session";

export const DAY_MS = 86_400_000;

export function dayNumber(ts: number): number {
  const date = new Date(ts);
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS;
}

export function dayToTime(day: number): number {
  const date = new Date(day * DAY_MS);
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 12).getTime();
}

export function weekdayOf(day: number): number {
  return new Date(day * DAY_MS).getUTCDay();
}

export function isFinishedSession(session: Session): boolean {
  return session.status !== "active" && session.endedAt !== null;
}

export function isCompleteSession(session: Session): boolean {
  return isFinishedSession(session) && (session.actualDurationMs ?? 0) >= session.targetDurationMs;
}

export function sessionDay(session: Session): number | null {
  return isFinishedSession(session) ? dayNumber(session.endedAt as number) : null;
}

export function creditedDays(targetDurationMs: number): number {
  return Math.ceil(targetDurationMs / DAY_MS);
}

export function goalDays(sessions: Session[]): Set<number> {
  const days = new Set<number>();
  sessions.filter(isCompleteSession).forEach((session) => {
    const lastDay = sessionDay(session) as number;
    const credited = creditedDays(session.targetDurationMs);
    for (let offset = 0; offset < credited; offset++) days.add(lastDay - offset);
  });
  return days;
}

export function partialDays(sessions: Session[]): Set<number> {
  const met = goalDays(sessions);
  const days = new Set<number>();
  sessions.forEach((session) => {
    const day = sessionDay(session);
    if (day !== null && !met.has(day)) days.add(day);
  });
  return days;
}
