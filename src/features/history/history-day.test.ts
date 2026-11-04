import { describe, expect, test } from "bun:test";
import { activeSession, finishedSession } from "@/features/streak/test-sessions";
import { dayNumber } from "@/features/streak/session-days";
import { dayTitle, daySessions, defaultDay, emptyDayText, totalFasts } from "./history-day";
import { monthIndexOf } from "./month-calendar";

const NOW = new Date(2026, 9, 18, 18, 13).getTime();
const dayOf = (date: Date) => dayNumber(date.getTime());

describe("historySummary", () => {
  test("total de todos os tempos", () => {
    const sessions = [
      finishedSession({ end: new Date(2026, 9, 17, 10), hours: 16 }),
      finishedSession({ end: new Date(2025, 2, 3, 10), hours: 4 }),
      activeSession(new Date(NOW)),
    ];

    expect(totalFasts(sessions)).toBe(2);
  });
});

describe("dayList", () => {
  test("titulo do dia", () => {
    expect(dayTitle(dayOf(new Date(NOW)), 1, NOW)).toBe("Hoje · 1 jejum");
    expect(dayTitle(dayOf(new Date(2026, 9, 17)), 2, NOW)).toBe("Ontem · 2 jejuns");
    expect(dayTitle(dayOf(new Date(2026, 9, 3)), 1, NOW)).toBe("3 de out. · 1 jejum");
    expect(dayTitle(dayOf(new Date(NOW)), 0, NOW)).toBe("Hoje");
  });

  test("dia creditado lista a sessao", () => {
    const long = finishedSession({ end: new Date(2026, 9, 14, 10), hours: 36, targetHours: 36 });
    const interrupted = finishedSession({
      end: new Date(2026, 9, 10, 10),
      hours: 30,
      targetHours: 36,
    });
    const sessions = [long, interrupted];

    expect(daySessions(sessions, dayOf(new Date(2026, 9, 13)))).toEqual([long]);
    expect(daySessions(sessions, dayOf(new Date(2026, 9, 14)))).toEqual([long]);
    expect(daySessions(sessions, dayOf(new Date(2026, 9, 12)))).toEqual([]);
    expect(daySessions(sessions, dayOf(new Date(2026, 9, 9)))).toEqual([]);
  });

  test("dia sem jejum", () => {
    expect(emptyDayText(dayOf(new Date(NOW)), NOW)).toBe("Nenhum jejum hoje ainda.");
    expect(emptyDayText(dayOf(new Date(2026, 9, 3)), NOW)).toBe("Nenhum jejum neste dia.");
  });

  test("dia inicial do mes", () => {
    const sessions = [
      finishedSession({ end: new Date(2026, 8, 20, 10), hours: 16 }),
      finishedSession({ end: new Date(2026, 8, 5, 10), hours: 16 }),
    ];
    const october = monthIndexOf(NOW);

    expect(defaultDay(sessions, october, NOW)).toBe(dayOf(new Date(NOW)));
    expect(defaultDay(sessions, october - 1, NOW)).toBe(dayOf(new Date(2026, 8, 20)));
    expect(defaultDay(sessions, october - 2, NOW)).toBeNull();
  });
});
