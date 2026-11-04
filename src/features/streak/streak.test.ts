import { describe, expect, test } from "bun:test";
import { currentStreak, lastSevenDays, streakCaption, streakSummary } from "./streak";
import { activeSession, finishedSession } from "./test-sessions";

const NOW = new Date(2026, 9, 18, 18, 13).getTime();
const met = (month: number, day: number) =>
  finishedSession({ end: new Date(2026, month, day, 18), hours: 16 });

describe("currentStreak", () => {
  test("hoje vazio nao quebra", () => {
    expect(currentStreak([met(9, 17), met(9, 16)], NOW)).toBe(2);
  });

  test("dois dias vazios zeram", () => {
    expect(currentStreak([met(9, 16), met(9, 15)], NOW)).toBe(0);
  });

  test("jejum ativo mantem os dias que cobre", () => {
    const active = activeSession(new Date(2026, 9, 17, 23));

    expect(currentStreak([met(9, 16), met(9, 15), active], NOW)).toBe(2);
    expect(currentStreak([met(9, 16), met(9, 15)], NOW)).toBe(0);
  });
});

describe("streakCaption", () => {
  const recordRun = Array.from({ length: 9 }, (_, index) => met(8, 10 + index));

  test("hoje feito", () => {
    const summary = streakSummary([...recordRun, met(9, 18), met(9, 17)], NOW);

    expect(summary.current).toBe(2);
    expect(streakCaption(summary)).toBe("Jejum de hoje feito · recorde 9 dias");
  });

  test("hoje pendente", () => {
    const summary = streakSummary([...recordRun, met(9, 17), met(9, 16)], NOW);

    expect(streakCaption(summary)).toBe("Falta o jejum de hoje · recorde 9 dias");
  });

  test("sem meta", () => {
    expect(streakCaption(streakSummary([], NOW))).toBe("Primeiro marco em 3 dias");
  });

  test("sequencia zerada", () => {
    expect(streakCaption(streakSummary(recordRun, NOW))).toBe("Recorde de 9 dias");
  });
});

describe("lastSevenDays", () => {
  test("termina hoje e marca creditados", () => {
    const credited = finishedSession({
      end: new Date(2026, 9, 16, 8),
      hours: 36,
      targetHours: 36,
    });

    const days = lastSevenDays([credited, met(9, 18)], NOW);

    expect(days.map((day) => day.label)).toEqual(["S", "T", "Q", "Q", "S", "S", "D"]);
    expect(days.map((day) => day.done)).toEqual([false, false, false, true, true, false, true]);
    expect(days.at(-1)?.isToday).toBe(true);
    expect(days.filter((day) => day.isToday)).toHaveLength(1);
  });
});
