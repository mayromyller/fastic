import type { Session } from "@/features/fasting/session";
import type { WeekStartsOn } from "@/features/settings/settings";
import {
  DAY_MS,
  dayNumber,
  goalDays,
  isCompleteSession,
  isFinishedSession,
  sessionDay,
  weekdayOf,
} from "@/features/streak/session-days";
import { dayUnit } from "@/features/streak/streak";
import { formatDuration, formatDurationShort, MONTHS_LONG } from "@/utils/format";

const HOUR_MS = 3_600_000;
const WINDOW_DAYS = 30;
const WINDOW_MONTHS = 12;
const TREND_WEEKS = 8;
const WEEK_DAYS = 7;
const MAX_HOURS_BAR = 24;
const AXIS_STEP_DAYS = 7;
const START_BUCKET_HOURS = 3;
const MONTH_SCALE_STEP = 40;
const MIN_BAR_RATIO = 0.03;
const EMPTY_BAR_RATIO = 0.015;
const MIN_COLUMN_RATIO = 0.04;
const STABLE_TREND_MS = HOUR_MS / 2;

export type MetricsPeriod = "days" | "months";
export type BarState = "goal" | "partial" | "empty";

const WEEKDAY_NAMES = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const WEEKDAY_PHRASES = [
  "aos domingos",
  "às segundas",
  "às terças",
  "às quartas",
  "às quintas",
  "às sextas",
  "aos sábados",
];

const NO_FASTS = "Sem jejuns no período.";

const finishedHours = (session: Session) => (session.actualDurationMs ?? 0) / HOUR_MS;

function monthIndexOfDay(day: number) {
  const date = new Date(day * DAY_MS);
  return date.getUTCFullYear() * 12 + date.getUTCMonth();
}

function firstDayOfMonth(monthIndex: number) {
  return Date.UTC(Math.floor(monthIndex / 12), monthIndex % 12, 1) / DAY_MS;
}

function periodStart(period: MetricsPeriod, now: number) {
  const today = dayNumber(now);
  if (period === "days") return today - WINDOW_DAYS + 1;
  return firstDayOfMonth(monthIndexOfDay(today) - WINDOW_MONTHS + 1);
}

export function periodSessions(sessions: Session[], period: MetricsPeriod, now: number) {
  const start = periodStart(period, now);
  const today = dayNumber(now);
  return sessions.filter(isFinishedSession).filter((session) => {
    const day = sessionDay(session) as number;
    return day >= start && day <= today;
  });
}

function periodGoalDays(sessions: Session[], period: MetricsPeriod, now: number) {
  const start = periodStart(period, now);
  const today = dayNumber(now);
  return [...goalDays(sessions)].filter((day) => day >= start && day <= today);
}

export function metricsSummary(sessions: Session[]) {
  const count = sessions.length;
  const totalMs = sessions.reduce((sum, session) => sum + (session.actualDurationMs ?? 0), 0);
  const met = sessions.filter(isCompleteSession).length;
  const average = count ? formatDuration(totalMs / count) : "0 h";
  const [averageValue, ...averageUnit] = average.split(" ");

  return {
    fasts: String(count),
    fastsLabel: count === 1 ? "Jejum no período" : "Jejuns no período",
    hours: String(Math.round(totalMs / HOUR_MS)),
    averageValue,
    averageUnit: averageUnit.join(" "),
    goalPercent: String(count ? Math.round((met / count) * 100) : 0),
  };
}

function barState(sessions: Session[]): BarState {
  if (sessions.length === 0) return "empty";
  return sessions.some(isCompleteSession) ? "goal" : "partial";
}

function barRatio(ratio: number) {
  return ratio > 0 ? Math.max(MIN_BAR_RATIO, Math.min(ratio, 1)) : EMPTY_BAR_RATIO;
}

export function hoursByDay(sessions: Session[], now: number) {
  const today = dayNumber(now);
  const start = today - WINDOW_DAYS + 1;
  const list = periodSessions(sessions, "days", now);

  const bars = Array.from({ length: WINDOW_DAYS }, (_, index) => {
    const day = start + index;
    const onDay = list.filter((session) => sessionDay(session) === day);
    const hours = onDay.reduce((sum, session) => sum + finishedHours(session), 0);
    return {
      key: String(day),
      ratio: barRatio(hours / MAX_HOURS_BAR),
      state: barState(onDay),
    };
  });

  const dayOfMonth = (index: number) => String(new Date((start + index) * DAY_MS).getUTCDate());
  const axisIndexes = [0, 7, 14, 21, 28, WINDOW_DAYS - 1].filter(
    (index) => index % AXIS_STEP_DAYS === 0 || index === WINDOW_DAYS - 1,
  );
  const goalCount = periodGoalDays(sessions, "days", now).length;

  return {
    title: "Horas por dia",
    headline: `${goalCount} de ${WINDOW_DAYS} dias com meta atingida.`,
    bars,
    axis: axisIndexes.map((index) => ({
      text: dayOfMonth(index),
      position: (index + 0.5) / WINDOW_DAYS,
    })),
    scale: {
      top: `${MAX_HOURS_BAR} h`,
      lines: [
        { label: "16 h", ratio: 2 / 3 },
        { label: "8 h", ratio: 1 / 3 },
      ],
    },
    legend: { goal: "Meta atingida", partial: "Parcial" },
  };
}

export function goalRatio(fastHours: number) {
  return Math.min(fastHours, MAX_HOURS_BAR) / MAX_HOURS_BAR;
}

export function hoursByMonth(sessions: Session[], now: number) {
  const current = monthIndexOfDay(dayNumber(now));
  const list = periodSessions(sessions, "months", now);

  const months = Array.from({ length: WINDOW_MONTHS }, (_, index) => {
    const month = current - WINDOW_MONTHS + 1 + index;
    const inMonth = list.filter(
      (session) => monthIndexOfDay(sessionDay(session) as number) === month,
    );
    return {
      month,
      hours: inMonth.reduce((sum, session) => sum + finishedHours(session), 0),
      state: inMonth.some((session) => !isCompleteSession(session))
        ? ("partial" as const)
        : barState(inMonth),
    };
  });

  const peak = months.reduce((best, month) => (month.hours > best.hours ? month : best));
  const top =
    Math.ceil(Math.max(MONTH_SCALE_STEP, peak.hours) / MONTH_SCALE_STEP) * MONTH_SCALE_STEP;
  const name = MONTHS_LONG[peak.month % 12];

  return {
    title: "Horas por mês",
    headline: peak.hours
      ? `Mês com mais horas: ${name.toLowerCase()}, com ${Math.round(peak.hours)} h.`
      : "Sem jejuns nos últimos 12 meses.",
    bars: months.map((month) => ({
      key: String(month.month),
      ratio: barRatio(month.hours / top),
      state: month.state,
    })),
    axis: months.map((month, index) => ({
      text: MONTHS_LONG[month.month % 12].charAt(0),
      position: (index + 0.5) / WINDOW_MONTHS,
    })),
    scale: { top: `${top} h`, lines: [{ label: `${top / 2} h`, ratio: 0.5 }] },
    legend: { goal: "Todos com meta", partial: "Algum parcial" },
  };
}

export function averageTrend(sessions: Session[], now: number) {
  const today = dayNumber(now);
  const finished = sessions.filter(isFinishedSession);

  const points = Array.from({ length: TREND_WEEKS }, (_, index) => {
    const weeksAgo = TREND_WEEKS - 1 - index;
    const last = today - weeksAgo * WEEK_DAYS;
    const first = last - WEEK_DAYS + 1;
    const inWeek = finished.filter((session) => {
      const day = sessionDay(session) as number;
      return day >= first && day <= last;
    });
    if (inWeek.length === 0) return null;
    const total = inWeek.reduce((sum, session) => sum + (session.actualDurationMs ?? 0), 0);
    return total / inWeek.length;
  });

  const known = points.filter((point): point is number => point !== null);
  if (known.length < 2) {
    return { headline: "Faça mais jejuns para ver a tendência.", points, maxHours: MAX_HOURS_BAR };
  }

  const first = known[0];
  const last = known.at(-1) as number;
  const isStable = Math.abs(last - first) < STABLE_TREND_MS;
  const verb = last > first ? "subiu" : "caiu";

  return {
    headline: isStable
      ? `Média estável em ${formatDurationShort(last)} por jejum.`
      : `A média ${verb} de ${formatDurationShort(first)} para ${formatDurationShort(last)}.`,
    points,
    maxHours: MAX_HOURS_BAR,
  };
}

export function protocolUsage(sessions: Session[]) {
  const counts = new Map<string, number>();
  sessions.forEach((session) => {
    counts.set(session.protocolLabel, (counts.get(session.protocolLabel) ?? 0) + 1);
  });

  const rows = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const total = sessions.length;
  const top = rows[0];

  return {
    headline: top
      ? `${top[0]} foi o mais usado: ${top[1]} de ${total} ${total === 1 ? "jejum" : "jejuns"}.`
      : NO_FASTS,
    rows: rows.map(([label, count], index) => ({
      label,
      value: `${count} · ${Math.round((count / total) * 100)}%`,
      ratio: count / top[1],
      highlighted: index === 0,
    })),
  };
}

export function weekdayGoals(
  sessions: Session[],
  period: MetricsPeriod,
  weekStartsOn: WeekStartsOn,
  now: number,
) {
  const counts = Array<number>(WEEK_DAYS).fill(0);
  periodGoalDays(sessions, period, now).forEach((day) => {
    counts[weekdayOf(day)] += 1;
  });

  const offset = weekStartsOn === "monday" ? 1 : 0;
  const order = Array.from({ length: WEEK_DAYS }, (_, index) => (index + offset) % WEEK_DAYS);
  const max = Math.max(...counts);

  return {
    headline: max
      ? `Você atinge a meta mais vezes ${WEEKDAY_PHRASES[counts.indexOf(max)]}.`
      : "Sem metas atingidas no período.",
    columns: order.map((weekday) => ({
      key: WEEKDAY_NAMES[weekday],
      label: WEEKDAY_NAMES[weekday],
      value: String(counts[weekday]),
      ratio: max ? Math.max(MIN_COLUMN_RATIO, counts[weekday] / max) : MIN_COLUMN_RATIO,
      highlighted: max > 0 && counts[weekday] === max,
    })),
  };
}

export function startHours(sessions: Session[]) {
  const buckets = Array<number>(24 / START_BUCKET_HOURS).fill(0);
  sessions.forEach((session) => {
    buckets[Math.floor(new Date(session.startedAt).getHours() / START_BUCKET_HOURS)] += 1;
  });

  const max = Math.max(...buckets);
  const best = buckets.indexOf(max);
  const startOf = (bucket: number) => `${String(bucket * START_BUCKET_HOURS).padStart(2, "0")}:00`;

  return {
    headline: max
      ? `Você costuma começar entre ${startOf(best)} e ${startOf(best + 1).replace("24:00", "00:00")}.`
      : NO_FASTS,
    columns: buckets.map((count, bucket) => ({
      key: String(bucket),
      label: `${bucket * START_BUCKET_HOURS}h`,
      value: "",
      ratio: max ? Math.max(MIN_COLUMN_RATIO, count / max) : MIN_COLUMN_RATIO,
      highlighted: max > 0 && count === max,
    })),
  };
}

interface StreakInsightInput {
  current: number;
  best: number;
}

export function streakInsight({ current, best }: StreakInsightInput) {
  if (current > 0 && current >= best) {
    return `Você está no seu recorde: ${current} ${dayUnit(current)} seguidos.`;
  }
  if (!best) return "Complete um jejum para começar uma sequência.";
  const left = best - current + 1;
  return `Faltam ${left} ${dayUnit(left)} para passar seu recorde.`;
}
