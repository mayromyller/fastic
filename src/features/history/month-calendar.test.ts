import { describe, expect, test } from "bun:test";
import { finishedSession } from "@/features/streak/test-sessions";
import { dayNumber } from "@/features/streak/session-days";
import {
  monthCalendar,
  monthForYear,
  monthIndexOf,
  monthNavigation,
  sessionMonths,
  type CalendarDay,
} from "./month-calendar";

const NOW = new Date(2026, 9, 18, 18, 13).getTime();
const OCTOBER = monthIndexOf(NOW);

function dayOf(weeks: (CalendarDay | null)[][], date: Date) {
  return weeks.flat().find((cell) => cell?.day === dayNumber(date.getTime()));
}

describe("monthCalendar", () => {
  test("resumo com dias de meta", () => {
    const sessions = Array.from({ length: 11 }, (_, i) =>
      finishedSession({ end: new Date(2026, 9, i + 1, 10), hours: 16 }),
    );

    expect(monthCalendar(sessions, OCTOBER, "sunday", NOW).summary).toBe(
      "11 de 31 dias com meta atingida",
    );
  });

  test("resumo sem meta", () => {
    const sessions = [finishedSession({ end: new Date(2026, 9, 9, 10), hours: 2 })];

    expect(monthCalendar(sessions, OCTOBER, "sunday", NOW).summary).toBe(
      "Nenhum dia com meta atingida neste mês",
    );
  });

  test("credito marca o dia", () => {
    const sessions = [
      finishedSession({ end: new Date(2026, 9, 14, 10), hours: 36, targetHours: 36 }),
    ];
    const { weeks } = monthCalendar(sessions, OCTOBER, "sunday", NOW);

    expect(dayOf(weeks, new Date(2026, 9, 14))?.state).toBe("goal");
    expect(dayOf(weeks, new Date(2026, 9, 13))?.state).toBe("goal");
    expect(dayOf(weeks, new Date(2026, 9, 12))?.state).toBe("none");
  });

  test("marca meta parcial e hoje", () => {
    const sessions = [
      finishedSession({ end: new Date(2026, 9, 17, 10), hours: 16 }),
      finishedSession({ end: new Date(2026, 9, 16, 10), hours: 8 }),
    ];
    const { weeks } = monthCalendar(sessions, OCTOBER, "sunday", NOW);

    expect(dayOf(weeks, new Date(2026, 9, 17))).toMatchObject({ state: "goal", isToday: false });
    expect(dayOf(weeks, new Date(2026, 9, 16))).toMatchObject({ state: "partial", progress: 0.5 });
    expect(dayOf(weeks, new Date(2026, 9, 18))).toMatchObject({ state: "none", isToday: true });
    expect(dayOf(weeks, new Date(2026, 9, 19))).toMatchObject({ isFuture: true });
  });

  test("inicio da semana", () => {
    const sunday = monthCalendar([], OCTOBER, "sunday", NOW);
    const monday = monthCalendar([], OCTOBER, "monday", NOW);

    expect(sunday.weekdays.join("")).toBe("DSTQQSS");
    expect(sunday.weeks[0].map((cell) => cell?.label ?? "")).toEqual([
      "",
      "",
      "",
      "",
      "1",
      "2",
      "3",
    ]);
    expect(monday.weekdays.join("")).toBe("STQQSSD");
    expect(monday.weeks[0].map((cell) => cell?.label ?? "")).toEqual([
      "",
      "",
      "",
      "1",
      "2",
      "3",
      "4",
    ]);
  });

  test("todas as semanas tem sete dias", () => {
    const { weeks } = monthCalendar([], OCTOBER, "sunday", NOW);

    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(weeks.flat().filter(Boolean)).toHaveLength(31);
  });
});

describe("monthNavigation", () => {
  const sessions = [finishedSession({ end: new Date(2026, 7, 20, 10), hours: 16 })];

  test("limites dos meses com sessoes", () => {
    expect(monthNavigation(sessions, OCTOBER, NOW)).toEqual({
      canGoBack: true,
      canGoForward: false,
    });
    expect(monthNavigation(sessions, OCTOBER - 2, NOW)).toEqual({
      canGoBack: false,
      canGoForward: true,
    });
  });

  test("sem sessoes fica no mes atual", () => {
    expect(monthNavigation([], OCTOBER, NOW)).toEqual({ canGoBack: false, canGoForward: false });
  });

  test("mes vem do fim e dos creditos da sessao", () => {
    const crossing = finishedSession({ end: new Date(2026, 9, 1, 10), hours: 36, targetHours: 36 });

    expect(sessionMonths([crossing])).toEqual([OCTOBER, OCTOBER - 1]);
  });

  test("ano escolhe o mes atual ou o mais recente", () => {
    const august2025 = 2025 * 12 + 7;
    const months = [OCTOBER, august2025, august2025 - 2];

    expect(monthForYear(months, 2026, NOW)).toBe(OCTOBER);
    expect(monthForYear(months, 2025, NOW)).toBe(august2025);
  });
});
