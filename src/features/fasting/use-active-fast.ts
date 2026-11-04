import { useState, useEffect, useRef } from "react";
import { useProtocolFindById } from "@/features/protocols/use-protocol-find-by-id";
import { useRepository } from "@/infra/repositories/repository-context";
import { buildNewSession, targetDurationMs } from "./new-session";
import {
  startFastingNotification,
  cancelFastingNotification,
} from "@/services/notificationService";

type FastStatus = "preparing" | "active" | "completed";

export function useActiveFast(protocolId: string) {
  const { session: sessionRepository } = useRepository();
  const protocol = useProtocolFindById(protocolId);
  const [status, setStatus] = useState<FastStatus>("preparing");
  const [elapsedMs, setElapsedMs] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [endedAt, setEndedAt] = useState<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);

  const targetMs = targetDurationMs(protocol?.fastHours);

  // Restaurar sessão ativa ao montar
  useEffect(() => {
    const active = sessionRepository.findActive(protocolId);

    if (active) {
      const { id: activeId, ...session } = active;
      const now = Date.now();
      const elapsed = now - session.startedAt;

      startTimeRef.current = session.startedAt;
      setSessionId(activeId);
      setStartedAt(session.startedAt);

      if (elapsed >= session.targetDurationMs) {
        sessionRepository.save({
          ...active,
          endedAt: now,
          actualDurationMs: elapsed,
          status: "completed",
        });
        setStatus("completed");
        setEndedAt(now);
        setElapsedMs(session.targetDurationMs);
        cancelFastingNotification();
      } else {
        setStatus("active");
        setElapsedMs(elapsed);

        // Repõe a notificação fixa caso o usuário a tenha dispensado com o app fechado.
        startFastingNotification({
          protocolId,
          protocolLabel: protocol?.label || "Jejum",
          startedAt: session.startedAt,
          targetMs: session.targetDurationMs,
        });

        intervalRef.current = setInterval(() => {
          setElapsedMs(Date.now() - session.startedAt);
        }, 1000);
      }
    }
  }, []);

  const startFast = () => {
    if (!protocol) return;

    const now = Date.now();
    startTimeRef.current = now;

    const session = buildNewSession(protocol, now);

    sessionRepository.save(session);
    setSessionId(session.id);
    setStartedAt(now);
    setEndedAt(null);
    setStatus("active");
    setElapsedMs(0);

    startFastingNotification({
      protocolId,
      protocolLabel: protocol.label,
      startedAt: now,
      targetMs,
    });

    intervalRef.current = setInterval(() => {
      setElapsedMs(Date.now() - now);
    }, 1000);
  };

  const stopFast = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    cancelFastingNotification();

    const existingSession = sessionId ? sessionRepository.findById(sessionId) : null;

    if (existingSession) {
      const now = Date.now();
      sessionRepository.save({
        ...existingSession,
        endedAt: now,
        actualDurationMs: now - existingSession.startedAt,
        status: "completed",
      });
      setElapsedMs(now - existingSession.startedAt);
      setEndedAt(now);
    }

    setStatus("completed");
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const progress = Math.min(elapsedMs / targetMs, 1);
  const remainingMs = Math.max(targetMs - elapsedMs, 0);

  return {
    protocol,
    status,
    progress,
    elapsedMs,
    remainingMs,
    targetMs,
    startedAt,
    endedAt,
    startFast,
    stopFast,
  };
}
