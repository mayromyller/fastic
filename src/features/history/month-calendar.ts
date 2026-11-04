import type { Session } from "@/features/fasting/session";
import type { WeekStartsOn } from "@/features/settings/settings";
import {
  DAY_MS,
  dayNumber,
  goalDays,
  isFinishedSession,
  partialDays,
  sessionDay,
  weekdayOf,
} from "@/features/streak/session-days";
import { WEEKDAY_LETTERS } from "@/features/streak/streak";

export type CalendarDayState = "goal" | "partial" | "none";

export interface CalendarDay {
  day: number;
  label: string;
  state: CalendarDayState;
  progress: number;
  isToday: boolean;
  isFuture: boolean;
}

export const monthIndexOf = (ts: number) => {
  const date = new Date(ts);
  return date.getFullYear() * 12 + date.getMonth();
};

export const monthIndexOfDay = (day: number) => {
  const date = new Date(day * DAY_MS);
  return date.getUTCFullYear() * 12 + date.getUTCMonth();
};

export const yearOfMonth = (monthIndex: number) => Math.floor(monthIndex / 12);
export const monthOfMonth = (monthIndex: number) => monthIndex % 12;

export function sessionMonths(sessions: Session[]): number[] {
  const days = [...goalDays(sessions), ...partialDays(sessions)];
  return [...new Set(days.map(monthIndexOfDay))].sort((a, b) => b - a);
}

export function monthNavigation(sessions: Session[], monthIndex: number, now: number) {
  const current = monthIndexOf(now);
  const oldest = Math.min(current, ...sessionMonths(sessions));
  return { canGoBack: monthIndex > oldest, canGoForward: monthIndex < current };
}

export function monthForYear(months: number[], year: number, now: number): number {
  const current = monthIndexOf(now);
  if (yearOfMonth(current) === year) return current;
  return months.find((month) => yearOfMonth(month) === year) ?? year * 12;
}

function dayProgress(sessions: Session[]) {
  const progress = new Map<number, number>();
  sessions.filter(isFinishedSession).forEach((session) => {
    const day = sessionDay(session) as number;
    const ratio = (session.actualDurationMs ?? 0) / session.targetDurationMs;
    progress.set(day, Math.max(progress.get(day) ?? 0, Math.min(ratio, 1)));
  });
  return progress;
}

function weekdayLetters(weekStartsOn: WeekStartsOn) {
  const offset = weekStartsOn === "monday" ? 1 : 0;
  return Array.from({ length: 7 }, (_, i) => WEEKDAY_LETTERS[(i + offset) % 7]);
}

function intoWeeks(cells: (CalendarDay | null)[]) {
  const weeks: (CalendarDay | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    const week = cells.slice(i, i + 7);
    weeks.push([...week, ...Array<null>(7 - week.length).fill(null)]);
  }
  return weeks;
}

export function monthCalendar(
  sessions: Session[],
  monthIndex: number,
  weekStartsOn: WeekStartsOn,
  now: number,
) {
  const year = yearOfMonth(monthIndex);
  const month = monthOfMonth(monthIndex);
  const firstDay = Date.UTC(year, month, 1) / DAY_MS;
  const dayCount = Date.UTC(year, month + 1, 1) / DAY_MS - firstDay;
  const met = goalDays(sessions);
  const partial = partialDays(sessions);
  const progress = dayProgress(sessions);
  const today = dayNumber(now);

  const days = Array.from({ length: dayCount }, (_, i): CalendarDay => {
    const day = firstDay + i;
    return {
      day,
      label: String(i + 1),
      state: met.has(day) ? "goal" : partial.has(day) ? "partial" : "none",
      progress: progress.get(day) ?? 0,
      isToday: day === today,
      isFuture: day > today,
    };
  });

  const leading = (weekdayOf(firstDay) - (weekStartsOn === "monday" ? 1 : 0) + 7) % 7;
  const goalCount = days.filter((day) => day.state === "goal").length;

  return {
    weekdays: weekdayLetters(weekStartsOn),
    weeks: intoWeeks([...Array<null>(leading).fill(null), ...days]),
    summary: goalCount
      ? `${goalCount} de ${dayCount} dias com meta atingida`
      : "Nenhum dia com meta atingida neste mês",
    isEmpty: days.every((day) => day.state === "none"),
  };
}
