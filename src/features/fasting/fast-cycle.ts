import type { Protocol } from "@/features/protocols/protocol";
import { buildNewSession } from "./new-session";
import type { Session } from "./session";
import type { SessionRepository } from "./session-repository";

export function startSession(repository: SessionRepository, protocol: Protocol, now: number) {
  const active = repository.findActive();
  if (active) return active;

  const session = buildNewSession(protocol, now);
  repository.save(session);
  return session;
}

export function finishAtGoal(repository: SessionRepository, sessionId: string, now: number) {
  const session = repository.findById(sessionId);
  if (session?.status !== "active") return false;

  const goalAt = session.startedAt + session.targetDurationMs;
  if (now < goalAt) return false;

  repository.save({
    ...session,
    endedAt: goalAt,
    actualDurationMs: session.targetDurationMs,
    status: "completed",
  });
  return true;
}

interface StopFastInput {
  sessions: SessionRepository;
  sessionId: string;
  now: number;
  cancelNotifications: () => unknown;
}

export function stopFast({ sessions, sessionId, now, cancelNotifications }: StopFastInput) {
  const session = sessions.findById(sessionId);
  if (session?.status !== "active") return;

  cancelNotifications();
  if (finishAtGoal(sessions, sessionId, now)) return;

  sessions.save({
    ...session,
    endedAt: now,
    actualDurationMs: now - session.startedAt,
    status: "interrupted",
  });
}

export function screenSession(
  repository: SessionRepository,
  protocolId: string,
  sessionId?: string,
): Session | null {
  const active = repository.findActive(protocolId);
  if (active) return active;
  return sessionId ? repository.findById(sessionId) : null;
}
