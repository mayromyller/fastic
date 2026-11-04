import type { Session } from "@/features/fasting/session";
import {
  creditedDays,
  DAY_MS,
  dayNumber,
  goalDays,
  isCompleteSession,
  isFinishedSession,
  sessionDay,
} from "@/features/streak/session-days";
import { currentStreak, streakRuns } from "@/features/streak/streak";
import { formatRelativeDay, sentenceCase } from "@/utils/format";
import { monthIndexOf, monthIndexOfDay } from "./month-calendar";

export function monthFasts(sessions: Session[], monthIndex: number) {
  return sessions
    .filter(isFinishedSession)
    .filter((session) => monthIndexOfDay(sessionDay(session) as number) === monthIndex).length;
}

export function monthStreak(sessions: Session[], monthIndex: number, now: number) {
  if (monthIndex === monthIndexOf(now)) {
    return { value: currentStreak(sessions, now), label: "Sequência atual" };
  }
  const days = [...goalDays(sessions)].filter((day) => monthIndexOfDay(day) === monthIndex);
  const longest = streakRuns(new Set(days)).reduce((best, run) => Math.max(best, run.length), 0);
  return { value: longest, label: "Melhor do mês" };
}

function coversDay(session: Session, day: number) {
  const lastDay = sessionDay(session);
  if (lastDay === null) return false;
  if (day === lastDay) return true;
  if (!isCompleteSession(session)) return false;
  return day < lastDay && day > lastDay - creditedDays(session.targetDurationMs);
}

export function daySessions(sessions: Session[], day: number) {
  return sessions
    .filter((session) => coversDay(session, day))
    .sort((a, b) => (b.endedAt as number) - (a.endedAt as number));
}

export function defaultDay(sessions: Session[], monthIndex: number, now: number) {
  if (monthIndexOf(now) === monthIndex) return dayNumber(now);
  const days = sessions
    .filter(isFinishedSession)
    .map((session) => sessionDay(session) as number)
    .filter((day) => monthIndexOfDay(day) === monthIndex);
  return days.length ? Math.max(...days) : null;
}

export function dayTitle(day: number, count: number, now: number) {
  const date = new Date(day * DAY_MS);
  const local = new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 12);
  const title = sentenceCase(formatRelativeDay(local.getTime(), now));
  return count ? `${title} · ${count} ${count === 1 ? "jejum" : "jejuns"}` : title;
}

export function emptyDayText(day: number, now: number) {
  return day === dayNumber(now) ? "Nenhum jejum hoje ainda." : "Nenhum jejum neste dia.";
}
