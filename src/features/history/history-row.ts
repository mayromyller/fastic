import type { Session } from "@/features/fasting/session";
import { formatDayBadge, formatDuration, formatGoalStatus } from "@/utils/format";

export function toHistoryRow(session: Session) {
  const actualMs = session.actualDurationMs ?? 0;
  const isInterrupted = session.status === "interrupted";
  const metGoal = actualMs >= session.targetDurationMs;
  const badge = formatDayBadge(session.startedAt);
  return {
    id: session.id,
    day: badge.day,
    dayCaption: badge.caption,
    protocolLabel: session.protocolLabel,
    duration: formatDuration(actualMs),
    statusText: isInterrupted
      ? "Interrompido"
      : formatGoalStatus(actualMs, session.targetDurationMs),
    tone: isInterrupted
      ? ("interrupted" as const)
      : metGoal
        ? ("met" as const)
        : ("below" as const),
  };
}
