import type { Session } from "@/features/fasting/session";
import { isCompleteSession } from "@/features/streak/session-days";
import { formatDayBadge, formatDuration } from "@/utils/format";

export function toHistoryRow(session: Session, now: number) {
  const met = isCompleteSession(session);
  const badge = formatDayBadge(session.endedAt as number, now);
  return {
    id: session.id,
    day: badge.day,
    dayCaption: badge.caption,
    protocolLabel: session.protocolLabel,
    duration: formatDuration(session.actualDurationMs ?? 0),
    statusText: met ? "Meta atingida" : "Interrompido",
    tone: met ? ("met" as const) : ("interrupted" as const),
  };
}
