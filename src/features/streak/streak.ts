import type { Session } from "@/features/fasting/session";
import { DAY_MS, dayNumber, goalDays, weekdayOf } from "./session-days";

export const WEEKDAY_LETTERS = "DSTQQSS";
const FIRST_MILESTONE = 3;

export interface StreakRun {
  start: number;
  end: number;
  length: number;
}

export interface StreakSummary {
  current: number;
  best: number;
  doneToday: boolean;
  hasRuns: boolean;
}

export function streakRuns(days: Set<number>): StreakRun[] {
  const runs: StreakRun[] = [];
  [...days]
    .sort((a, b) => a - b)
    .forEach((day) => {
      const last = runs.at(-1);
      if (last && day === last.end + 1) {
        last.end = day;
        last.length += 1;
      } else {
        runs.push({ start: day, end: day, length: 1 });
      }
    });
  return runs;
}

function coveredByActive(sessions: Session[], now: number): Set<number> {
  const active = sessions.find((session) => session.status === "active");
  const covered = new Set<number>();
  if (!active) return covered;
  for (let day = dayNumber(active.startedAt); day <= dayNumber(now); day++) covered.add(day);
  return covered;
}

export function currentStreak(sessions: Session[], now: number): number {
  const met = goalDays(sessions);
  const covered = coveredByActive(sessions, now);
  const today = dayNumber(now);

  let streak = 0;
  for (let day = today; ; day--) {
    if (met.has(day)) streak += 1;
    else if (day !== today && !covered.has(day)) break;
  }
  return streak;
}

export function streakSummary(sessions: Session[], now: number): StreakSummary {
  const met = goalDays(sessions);
  const runs = streakRuns(met);
  return {
    current: currentStreak(sessions, now),
    best: runs.reduce((best, run) => Math.max(best, run.length), 0),
    doneToday: met.has(dayNumber(now)),
    hasRuns: runs.length > 0,
  };
}

export const dayUnit = (count: number) => (count === 1 ? "dia" : "dias");

export function streakCaption({ current, best, doneToday, hasRuns }: StreakSummary): string {
  if (current > 0) {
    const today = doneToday ? "Jejum de hoje feito" : "Falta o jejum de hoje";
    return `${today} · recorde ${best} ${dayUnit(best)}`;
  }
  return hasRuns
    ? `Recorde de ${best} ${dayUnit(best)}`
    : `Primeiro marco em ${FIRST_MILESTONE} dias`;
}

export function lastSevenDays(sessions: Session[], now: number) {
  const met = goalDays(sessions);
  const today = dayNumber(now);
  return Array.from({ length: 7 }, (_, index) => {
    const day = today - 6 + index;
    return {
      day,
      label: WEEKDAY_LETTERS[weekdayOf(day)],
      dayOfMonth: String(new Date(day * DAY_MS).getUTCDate()),
      done: met.has(day),
      isToday: day === today,
    };
  });
}
