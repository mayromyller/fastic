import { describe, expect, test } from "bun:test";
import { creditedDays, dayNumber, goalDays, isCompleteSession, sessionDay } from "./session-days";
import { finishedSession, HOUR_MS } from "./test-sessions";

describe("sessionRules", () => {
  test("jejum completo no limite da meta", () => {
    const atGoal = finishedSession({ end: new Date(2026, 9, 18, 18), hours: 16 });
    const below = {
      ...atGoal,
      actualDurationMs: atGoal.targetDurationMs - 1,
    };

    expect(isCompleteSession(atGoal)).toBe(true);
    expect(isCompleteSession(below)).toBe(false);
  });

  test("sessionDay usa o fim da sessao", () => {
    const session = finishedSession({ end: new Date(2026, 9, 19, 15), hours: 16 });

    expect(new Date(session.startedAt).getDate()).toBe(18);
    expect(sessionDay(session)).toBe(dayNumber(new Date(2026, 9, 19).getTime()));
  });

  test("interrompida nao soma a sequencia", () => {
    const session = finishedSession({ end: new Date(2026, 9, 18, 18), hours: 8 });

    expect(session.status).toBe("interrupted");
    expect(goalDays([session]).size).toBe(0);
  });
});

describe("creditedDays", () => {
  test("credita dias pela meta", () => {
    expect(creditedDays(16 * HOUR_MS)).toBe(1);
    expect(creditedDays(25 * HOUR_MS)).toBe(2);
    expect(creditedDays(36 * HOUR_MS)).toBe(2);
    expect(creditedDays(48 * HOUR_MS)).toBe(2);
  });

  test("marca os dias terminando no fim da sessao", () => {
    const session = finishedSession({ end: new Date(2026, 9, 18, 8), hours: 36, targetHours: 36 });
    const today = dayNumber(new Date(2026, 9, 18).getTime());

    expect([...goalDays([session])].sort()).toEqual([today - 1, today]);
  });
});
