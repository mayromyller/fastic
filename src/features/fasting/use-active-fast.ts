import { useEffect, useState } from "react";
import { useProtocolFindById } from "@/features/protocols/use-protocol-find-by-id";
import { goalNotifyAt } from "@/features/settings/preferences";
import { useSettingsGet } from "@/features/settings/use-settings-get";
import { useRepository } from "@/infra/repositories/repository-context";
import {
  cancelFastingNotification,
  startFastingNotification,
} from "@/services/notificationService";
import { screenSession, startSession, stopFast as stopSession } from "./fast-cycle";
import { targetDurationMs } from "./new-session";
import type { Session } from "./session";
import { useSessionFindAll } from "./use-session-find-all";

type FastStatus = "preparing" | "active" | "completed";

function fastStatus(session: Session | null): FastStatus {
  if (!session) return "preparing";
  return session.status === "active" ? "active" : "completed";
}

function fastElapsedMs(session: Session | null, now: number) {
  if (!session) return 0;
  if (session.status !== "active") return session.actualDurationMs ?? 0;
  return Math.min(Math.max(now - session.startedAt, 0), session.targetDurationMs);
}

export function useActiveFast(protocolId: string, notifiedSessionId?: string) {
  const { session: sessionRepository } = useRepository();
  const protocol = useProtocolFindById(protocolId);
  const sessions = useSessionFindAll();
  const { notifyOnGoal } = useSettingsGet();
  const [sessionId, setSessionId] = useState(
    () => screenSession(sessionRepository, protocolId, notifiedSessionId)?.id ?? null,
  );
  const [openedAt, setOpenedAt] = useState(() => Date.now());
  const [now, setNow] = useState(openedAt);

  const session = sessions.find((candidate) => candidate.id === sessionId) ?? null;
  const status = fastStatus(session);
  const targetMs = session?.targetDurationMs ?? targetDurationMs(protocol?.fastHours);
  const elapsedMs = fastElapsedMs(session, now);

  useEffect(() => {
    if (status === "completed") return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [status]);

  // Repõe a notificação fixa caso o usuário a tenha dispensado com o app fechado.
  useEffect(() => {
    if (session?.status !== "active") return;
    startFastingNotification({
      sessionId: session.id,
      protocolId: session.protocolId,
      protocolLabel: session.protocolLabel,
      startedAt: session.startedAt,
      targetMs: session.targetDurationMs,
      goalAt: goalNotifyAt(notifyOnGoal, session.startedAt + session.targetDurationMs, Date.now()),
    });
  }, []);

  const startFast = () => {
    if (!protocol) return;

    const startedAt = Date.now();
    const started = startSession(sessionRepository, protocol, startedAt);
    setSessionId(started.id);
    setOpenedAt(startedAt);
    setNow(startedAt);

    startFastingNotification({
      sessionId: started.id,
      protocolId: started.protocolId,
      protocolLabel: started.protocolLabel,
      startedAt: started.startedAt,
      targetMs: started.targetDurationMs,
      goalAt: goalNotifyAt(notifyOnGoal, started.startedAt + started.targetDurationMs, startedAt),
    });
  };

  const stopFast = () => {
    if (!sessionId) return;
    stopSession({
      sessions: sessionRepository,
      sessionId,
      now: Date.now(),
      cancelNotifications: cancelFastingNotification,
    });
  };

  return {
    label: session?.protocolLabel ?? protocol?.label ?? "",
    status,
    progress: Math.min(elapsedMs / targetMs, 1),
    elapsedMs,
    remainingMs: Math.max(targetMs - elapsedMs, 0),
    targetMs,
    startedAt: session?.startedAt ?? null,
    endedAt: session?.endedAt ?? null,
    now,
    openedMs: now - openedAt,
    startFast,
    stopFast,
  };
}
