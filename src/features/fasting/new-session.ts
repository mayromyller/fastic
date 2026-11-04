import type { Protocol } from "@/features/protocols/protocol";
import type { Session } from "./session";

const HOUR_MS = 60 * 60 * 1000;
const FALLBACK_FAST_HOURS = 16;

export function targetDurationMs(fastHours: number | undefined): number {
  return (fastHours || FALLBACK_FAST_HOURS) * HOUR_MS;
}

export function buildNewSession(protocol: Protocol, now: number): Session {
  return {
    id: `session-${now}`,
    protocolId: protocol.id,
    protocolLabel: protocol.label,
    startedAt: now,
    endedAt: null,
    targetDurationMs: targetDurationMs(protocol.fastHours),
    actualDurationMs: null,
    status: "active",
  };
}
