import { describe, expect, mock, test } from "bun:test";
import type { Protocol } from "@/features/protocols/protocol";
import { activeSession, finishedSession, HOUR_MS } from "@/features/streak/test-sessions";
import { finishAtGoal, screenSession, startSession, stopFast } from "./fast-cycle";
import type { Session } from "./session";
import type { SessionRepository } from "./session-repository";

const START = new Date(2026, 9, 18, 2, 0);
const GOAL_AT = START.getTime() + 16 * HOUR_MS;

const protocol: Protocol = {
  id: "protocol-3",
  label: "18:6",
  levelLabel: "AVANÇADO",
  level: "avancado",
  fastHours: 18,
  eatHours: 6,
  iconName: "Flame",
  accent: "orange",
};

function createSessionRepository(initial: Session[] = []) {
  const sessions = new Map(initial.map((session) => [session.id, session]));
  const save = mock((session: Session) => {
    sessions.set(session.id, session);
  });
  const repository: SessionRepository = {
    findAll: () => [...sessions.values()],
    findById: (id) => sessions.get(id) ?? null,
    findActive: (protocolId) =>
      [...sessions.values()].find(
        (session) =>
          session.status === "active" && (!protocolId || session.protocolId === protocolId),
      ) ?? null,
    save,
    subscribe: () => () => undefined,
  };
  return { repository, save };
}

describe("fastCycle", () => {
  test("comecar cria uma sessao ativa", () => {
    const { repository } = createSessionRepository();

    const session = startSession(repository, protocol, GOAL_AT);

    expect(session).toMatchObject({ protocolId: "protocol-3", status: "active" });
    expect(repository.findAll()).toEqual([session]);
  });

  test("nao cria segunda sessao ativa", () => {
    const active = activeSession(START);
    const { repository, save } = createSessionRepository([active]);

    expect(startSession(repository, protocol, GOAL_AT)).toEqual(active);
    expect(repository.findAll()).toHaveLength(1);
    expect(save).not.toHaveBeenCalled();
  });

  test("meta encerra com os valores da meta", () => {
    const active = activeSession(START);
    const { repository } = createSessionRepository([active]);

    expect(finishAtGoal(repository, active.id, GOAL_AT)).toBe(true);
    expect(repository.findById(active.id)).toMatchObject({
      status: "completed",
      endedAt: GOAL_AT,
      actualDurationMs: 16 * HOUR_MS,
    });
  });

  test("antes da meta nao encerra", () => {
    const active = activeSession(START);
    const { repository } = createSessionRepository([active]);

    expect(finishAtGoal(repository, active.id, GOAL_AT - 1)).toBe(false);
    expect(repository.findById(active.id)?.status).toBe("active");
  });

  test("reabertura usa a data da meta", () => {
    const active = activeSession(START);
    const { repository } = createSessionRepository([active]);

    finishAtGoal(repository, active.id, GOAL_AT + 8 * HOUR_MS);

    expect(repository.findById(active.id)).toMatchObject({
      endedAt: GOAL_AT,
      actualDurationMs: 16 * HOUR_MS,
    });
  });

  test("encerrar duas vezes nao muda a sessao", () => {
    const active = activeSession(START);
    const { repository, save } = createSessionRepository([active]);

    finishAtGoal(repository, active.id, GOAL_AT);
    expect(finishAtGoal(repository, active.id, GOAL_AT + HOUR_MS)).toBe(false);

    expect(save).toHaveBeenCalledTimes(1);
    expect(repository.findById(active.id)?.endedAt).toBe(GOAL_AT);
  });

  test("encerrar grava interrupted e cancela notificacoes", () => {
    const active = activeSession(START);
    const { repository } = createSessionRepository([active]);
    const cancelNotifications = mock(() => undefined);
    const now = START.getTime() + 4 * HOUR_MS;

    stopFast({ sessions: repository, sessionId: active.id, now, cancelNotifications });

    expect(repository.findById(active.id)).toMatchObject({
      status: "interrupted",
      endedAt: now,
      actualDurationMs: 4 * HOUR_MS,
    });
    expect(cancelNotifications).toHaveBeenCalledTimes(1);
  });

  test("encerrar depois da meta conta como meta atingida", () => {
    const active = activeSession(START);
    const { repository } = createSessionRepository([active]);

    stopFast({
      sessions: repository,
      sessionId: active.id,
      now: GOAL_AT + HOUR_MS,
      cancelNotifications: () => undefined,
    });

    expect(repository.findById(active.id)).toMatchObject({
      status: "completed",
      endedAt: GOAL_AT,
      actualDurationMs: 16 * HOUR_MS,
    });
  });
});

describe("finishedSession", () => {
  test("localiza a sessao encerrada do aviso", () => {
    const finished = finishedSession({ end: new Date(GOAL_AT), hours: 16 });
    const { repository } = createSessionRepository([finished]);

    expect(screenSession(repository, "protocol-2", finished.id)).toEqual(finished);
  });

  test("sem aviso e sem jejum ativo fica na preparacao", () => {
    const finished = finishedSession({ end: new Date(GOAL_AT), hours: 16 });
    const { repository } = createSessionRepository([finished]);

    expect(screenSession(repository, "protocol-2")).toBeNull();
  });

  test("o jejum ativo vale mais que o aviso antigo", () => {
    const finished = finishedSession({ end: new Date(GOAL_AT), hours: 16 });
    const active = activeSession(new Date(GOAL_AT + HOUR_MS));
    const { repository } = createSessionRepository([finished, active]);

    expect(screenSession(repository, "protocol-2", finished.id)).toEqual(active);
  });
});
