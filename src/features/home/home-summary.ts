import type { Session } from "@/features/fasting/session";
import {
  dayNumber,
  goalDays,
  isFinishedSession,
  partialDays,
  sessionDay,
} from "@/features/streak/session-days";
import {
  formatClock,
  formatDuration,
  formatDurationShort,
  formatRelativeDay,
} from "@/utils/format";

const METRICS_WINDOW_DAYS = 30;
const SPARK_DAYS = 14;
const SPARK_MIN_SCALE = 0.12;
const HOUR_MS = 3_600_000;

export function greeting(userName: string): string {
  return `Olá, ${userName.split(" ")[0]}`;
}

function lastFinishedSession(sessions: Session[]): Session | null {
  return sessions
    .filter(isFinishedSession)
    .reduce<Session | null>(
      (last, session) =>
        !last || (session.endedAt as number) > (last.endedAt as number) ? session : last,
      null,
    );
}

export function heroState(sessions: Session[], active: Session | null, now: number) {
  if (active) {
    const elapsedMs = Math.max(0, now - active.startedAt);
    const progress = Math.min(1, elapsedMs / active.targetDurationMs);
    const remainingMs = Math.max(0, active.targetDurationMs - elapsedMs);
    return {
      label: "Em jejum",
      title: `Em jejum há ${formatDurationShort(elapsedMs)}`,
      subtitle: `${active.protocolLabel} · ${Math.floor(progress * 100)}% da meta · faltam ${formatDurationShort(remainingMs)}.`,
      progress,
    };
  }

  const last = lastFinishedSession(sessions);
  if (!last) {
    return {
      label: "Agora",
      title: "Seu primeiro jejum",
      subtitle: "Escolha um protocolo para começar. Seu progresso aparece aqui.",
      progress: null,
    };
  }

  const endedAt = last.endedAt as number;
  return {
    label: "Agora",
    title: "Janela aberta",
    subtitle: `Seu último jejum terminou ${formatRelativeDay(endedAt, now)} às ${formatClock(endedAt)}.`,
    progress: null,
  };
}

export function historyCard(sessions: Session[], now: number) {
  const last = lastFinishedSession(sessions);
  if (!last) {
    return {
      value: "0",
      unit: "jejuns",
      caption: "Seus jejuns ficam guardados aqui, dia a dia.",
    };
  }

  const today = new Date(now);
  const monthCount = sessions.filter(isFinishedSession).filter((session) => {
    const endedAt = new Date(session.endedAt as number);
    return endedAt.getFullYear() === today.getFullYear() && endedAt.getMonth() === today.getMonth();
  }).length;

  return {
    value: formatDuration(last.actualDurationMs ?? 0),
    unit: "",
    caption: `Último jejum · ${formatRelativeDay(last.endedAt as number, now)} · ${monthCount} ${monthCount === 1 ? "jejum" : "jejuns"} este mês`,
  };
}

export function lastFourteenDays(sessions: Session[], now: number) {
  const met = goalDays(sessions);
  const partial = partialDays(sessions);
  const today = dayNumber(now);
  return Array.from({ length: 14 }, (_, index) => {
    const day = today - 13 + index;
    const state = met.has(day) ? "met" : partial.has(day) ? "partial" : "empty";
    return { state, isToday: day === today };
  });
}

function hoursByDay(sessions: Session[]) {
  const hours = new Map<number, number>();
  sessions.filter(isFinishedSession).forEach((session) => {
    const day = sessionDay(session) as number;
    hours.set(day, (hours.get(day) ?? 0) + (session.actualDurationMs ?? 0) / HOUR_MS);
  });
  return hours;
}

export function metricsCard(sessions: Session[], now: number) {
  const today = dayNumber(now);
  const firstDay = today - METRICS_WINDOW_DAYS + 1;
  const inWindow = (day: number) => day >= firstDay && day <= today;
  const hours = hoursByDay(sessions);

  const bars = Array.from({ length: SPARK_DAYS }, (_, index) => {
    const value = hours.get(today - SPARK_DAYS + 1 + index) ?? 0;
    return { scale: Math.max(SPARK_MIN_SCALE, Math.min(1, value / 24)), empty: value === 0 };
  });

  const isEmpty = ![...hours.keys()].some(inWindow);
  if (isEmpty) {
    return {
      value: "0",
      caption: "Gráficos de horas, protocolos e horários depois do primeiro jejum",
      bars,
    };
  }

  const metCount = [...goalDays(sessions)].filter(inWindow).length;
  return {
    value: `${metCount}/${METRICS_WINDOW_DAYS}`,
    caption: `com meta atingida nos últimos ${METRICS_WINDOW_DAYS} dias`,
    bars,
  };
}

export function homeCta(active: Session | null) {
  if (active) {
    return {
      label: "Ver jejum em andamento",
      href: { pathname: "/active-fast", params: { protocolId: active.protocolId } },
    } as const;
  }
  return { label: "Escolher jejum", href: "/protocol" } as const;
}
