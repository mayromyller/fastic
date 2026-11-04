import type { Session } from "@/features/fasting/session";

export const HOUR_MS = 3_600_000;

interface FinishedInput {
  end: Date;
  hours: number;
  targetHours?: number;
  label?: string;
}

export function finishedSession({ end, hours, targetHours = 16, label = "16:8" }: FinishedInput) {
  const endedAt = end.getTime();
  const actualDurationMs = hours * HOUR_MS;
  const targetDurationMs = targetHours * HOUR_MS;
  const session: Session = {
    id: `session-${endedAt}`,
    protocolId: "protocol-2",
    protocolLabel: label,
    startedAt: endedAt - actualDurationMs,
    endedAt,
    targetDurationMs,
    actualDurationMs,
    status: actualDurationMs >= targetDurationMs ? "completed" : "interrupted",
  };
  return session;
}

export function activeSession(start: Date, targetHours = 16): Session {
  return {
    id: `session-${start.getTime()}`,
    protocolId: "protocol-2",
    protocolLabel: "16:8",
    startedAt: start.getTime(),
    endedAt: null,
    targetDurationMs: targetHours * HOUR_MS,
    actualDurationMs: null,
    status: "active",
  };
}
