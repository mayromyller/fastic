import { useState, useEffect, useRef } from 'react';
import { useRow, useTable } from 'tinybase/ui-react';
import { store } from '../../store/store';
import type { SessionRow } from '../../store/schema';
import {
  startFastingNotification,
  updateFastingNotification,
  cancelFastingNotification,
} from '../../services/notificationService';

type FastStatus = 'preparing' | 'active' | 'completed';

export function useActiveFast(protocolId: string) {
  const protocol = useRow('protocols', protocolId);
  const sessions = useTable('sessions');
  const [status, setStatus] = useState<FastStatus>('preparing');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [endedAt, setEndedAt] = useState<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const lastNotificationUpdateRef = useRef<number>(0);

  const targetMs = ((protocol?.fastHours as number) || 16) * 60 * 60 * 1000;

  // Restaurar sessão ativa ao montar
  useEffect(() => {
    const sessionIds = Object.keys(sessions);
    const activeId = sessionIds.find((id) => {
      const s = sessions[id] as any;
      return s?.status === 'active' && s?.protocolId === protocolId;
    });

    if (activeId) {
      const session = sessions[activeId] as any;
      const now = Date.now();
      const elapsed = now - session.startedAt;

      startTimeRef.current = session.startedAt;
      setSessionId(activeId);
      setStartedAt(session.startedAt);

      if (elapsed >= session.targetDurationMs) {
        store.setRow('sessions', activeId, {
          ...session,
          endedAt: now,
          actualDurationMs: elapsed,
          status: 'completed',
        });
        setStatus('completed');
        setEndedAt(now);
        setElapsedMs(session.targetDurationMs);
        cancelFastingNotification();
      } else {
        setStatus('active');
        setElapsedMs(elapsed);

        const protocolLabel = (protocol?.label as string) || 'Jejum';
        startFastingNotification(protocolLabel, session.targetDurationMs);

        intervalRef.current = setInterval(() => {
          const currentElapsed = Date.now() - session.startedAt;
          setElapsedMs(currentElapsed);

          if (Date.now() - lastNotificationUpdateRef.current >= 30_000) {
            lastNotificationUpdateRef.current = Date.now();
            updateFastingNotification(protocolLabel, currentElapsed, session.targetDurationMs);
          }
        }, 1000);
      }
    }
  }, []);

  const startFast = () => {
    const id = `session-${Date.now()}`;
    const now = Date.now();
    startTimeRef.current = now;

    const session: SessionRow = {
      protocolId,
      startedAt: now,
      endedAt: null,
      targetDurationMs: targetMs,
      actualDurationMs: null,
      status: 'active',
    };

    store.setRow('sessions', id, session as any);
    setSessionId(id);
    setStartedAt(now);
    setEndedAt(null);
    setStatus('active');
    setElapsedMs(0);

    const protocolLabel = (protocol?.label as string) || 'Jejum';
    startFastingNotification(protocolLabel, targetMs);
    lastNotificationUpdateRef.current = Date.now();

    intervalRef.current = setInterval(() => {
      const currentElapsed = Date.now() - now;
      setElapsedMs(currentElapsed);

      if (Date.now() - lastNotificationUpdateRef.current >= 30_000) {
        lastNotificationUpdateRef.current = Date.now();
        updateFastingNotification(protocolLabel, currentElapsed, targetMs);
      }
    }, 1000);
  };

  const stopFast = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    cancelFastingNotification();

    if (sessionId) {
      const now = Date.now();
      const existingSession = store.getRow('sessions', sessionId) as any;
      store.setRow('sessions', sessionId, {
        ...existingSession,
        endedAt: now,
        actualDurationMs: now - existingSession.startedAt,
        status: 'completed',
      });
      setElapsedMs(now - existingSession.startedAt);
      setEndedAt(now);
    }

    setStatus('completed');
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
