import type { Session } from "@/features/fasting/session";
import {
  creditedDays,
  dayNumber,
  isCompleteSession,
  isFinishedSession,
  sessionDay,
} from "@/features/streak/session-days";
import { formatRelativeDay, sentenceCase } from "@/utils/format";
import { monthIndexOf } from "./month-calendar";

const DAY_MS = 86_400_000;

export function totalFasts(sessions: Session[]) {
  return sessions.filter(isFinishedSession).length;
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

function monthOfDay(day: number) {
  const date = new Date(day * DAY_MS);
  return date.getUTCFullYear() * 12 + date.getUTCMonth();
}

export function defaultDay(sessions: Session[], monthIndex: number, now: number) {
  if (monthIndexOf(now) === monthIndex) return dayNumber(now);
  const days = sessions
    .filter(isFinishedSession)
    .map((session) => sessionDay(session) as number)
    .filter((day) => monthOfDay(day) === monthIndex);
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
