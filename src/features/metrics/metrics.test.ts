import { describe, expect, test } from "bun:test";
import { activeSession, finishedSession, HOUR_MS } from "@/features/streak/test-sessions";
import {
  averageTrend,
  goalRatio,
  hoursByDay,
  hoursByMonth,
  metricsSummary,
  periodSessions,
  protocolUsage,
  startHours,
  streakInsight,
  weekdayGoals,
} from "./metrics";

const NOW = new Date(2026, 9, 18, 18, 13).getTime();
const october = (day: number, hour = 10) => new Date(2026, 9, day, hour);

describe("metricsSummary", () => {
  test("conta toda sessao encerrada", () => {
    const sessions = [
      finishedSession({ end: october(17), hours: 0.05 }),
      finishedSession({ end: october(16), hours: 16 }),
      finishedSession({ end: new Date(2026, 7, 1), hours: 16 }),
      activeSession(new Date(NOW)),
    ];

    const list = periodSessions(sessions, "days", NOW);

    expect(list).toHaveLength(2);
    expect(metricsSummary(list).fasts).toBe("2");
  });

  test("percentual por sessao", () => {
    const sessions = [
      finishedSession({ end: october(17, 9), hours: 16 }),
      finishedSession({ end: october(17, 20), hours: 2 }),
      finishedSession({ end: october(16), hours: 3 }),
      finishedSession({ end: october(15), hours: 3 }),
    ];

    expect(metricsSummary(sessions).goalPercent).toBe("25");
  });

  test("media e horas", () => {
    const sessions = [
      finishedSession({ end: october(17), hours: 20 }),
      finishedSession({ end: october(16), hours: 16 }),
    ];

    expect(metricsSummary(sessions)).toMatchObject({
      hours: "36",
      averageValue: "18",
      averageUnit: "h 00 min",
    });
  });

  test("um jejum no singular", () => {
    const sessions = [finishedSession({ end: october(17), hours: 16 })];

    expect(metricsSummary(sessions).fastsLabel).toBe("Jejum no período");
  });

  test("sem sessoes fica zerado", () => {
    expect(metricsSummary([])).toEqual({
      fasts: "0",
      fastsLabel: "Jejuns no período",
      hours: "0",
      averageValue: "0",
      averageUnit: "h",
      goalPercent: "0",
    });
  });
});

describe("hoursByDay", () => {
  test("limita a barra a 24 h", () => {
    const sessions = [finishedSession({ end: october(17), hours: 36, targetHours: 36 })];
    const { bars } = hoursByDay(sessions, NOW);

    expect(bars.find((bar) => bar.state !== "empty")?.ratio).toBe(1);
    expect(bars.filter((bar) => bar.state !== "empty")).toHaveLength(1);
  });

  test("cor pela meta da propria sessao", () => {
    const sessions = [
      finishedSession({ end: october(17), hours: 16, targetHours: 18 }),
      finishedSession({ end: october(16), hours: 13, targetHours: 13 }),
    ];
    const { bars } = hoursByDay(sessions, NOW);

    expect(bars.at(-2)?.state).toBe("partial");
    expect(bars.at(-3)?.state).toBe("goal");
    expect(goalRatio(16)).toBeCloseTo(2 / 3);
    expect(goalRatio(36)).toBe(1);
  });

  test("resumo e eixo", () => {
    const sessions = [finishedSession({ end: october(17), hours: 16 })];
    const chart = hoursByDay(sessions, NOW);

    expect(chart.headline).toBe("1 de 30 dias com meta atingida.");
    expect(chart.axis.map((label) => label.text)).toEqual(["19", "26", "3", "10", "17", "18"]);
  });
});

describe("barRatio", () => {
  test("dia vazio e barra curta tem altura minima", () => {
    const sessions = [finishedSession({ end: october(17), hours: 0.1 })];
    const { bars } = hoursByDay(sessions, NOW);

    expect(bars.at(-2)?.ratio).toBe(0.03);
    expect(bars.at(-3)?.ratio).toBe(0.015);
  });
});

describe("hoursByMonth", () => {
  test("meses de calendario", () => {
    const sessions = [
      finishedSession({ end: new Date(2026, 9, 1, 8), hours: 16 }),
      finishedSession({ end: new Date(2026, 8, 30, 8), hours: 20 }),
      finishedSession({ end: new Date(2025, 10, 1, 8), hours: 16 }),
      finishedSession({ end: new Date(2025, 9, 31, 8), hours: 16 }),
    ];
    const chart = hoursByMonth(sessions, NOW);

    expect(chart.bars).toHaveLength(12);
    expect(chart.axis[0].text).toBe("N");
    expect(chart.axis.at(-1)?.text).toBe("O");
    expect(chart.bars[0].state).toBe("goal");
    expect(chart.headline).toBe("Mês com mais horas: setembro, com 20 h.");
    expect(chart.scale.top).toBe("40 h");
  });

  test("escala em multiplos de 40 h", () => {
    const sessions = [finishedSession({ end: october(3), hours: 246 })];
    const { scale } = hoursByMonth(sessions, NOW);

    expect(scale.top).toBe("280 h");
    expect(scale.lines[0].label).toBe("140 h");
  });

  test("sem jejuns nos doze meses", () => {
    expect(hoursByMonth([], NOW).headline).toBe("Sem jejuns nos últimos 12 meses.");
  });

  test("marca algum parcial", () => {
    const sessions = [
      finishedSession({ end: october(3), hours: 16 }),
      finishedSession({ end: october(2), hours: 2 }),
      finishedSession({ end: new Date(2026, 8, 3), hours: 16 }),
    ];
    const { bars } = hoursByMonth(sessions, NOW);

    expect(bars.at(-1)?.state).toBe("partial");
    expect(bars.at(-2)?.state).toBe("goal");
    expect(bars.at(-3)?.state).toBe("empty");
  });
});

describe("averageTrend", () => {
  test("oito semanas moveis", () => {
    const sessions = [
      finishedSession({ end: october(18), hours: 15 }),
      finishedSession({ end: october(11), hours: 20 }),
      finishedSession({ end: new Date(2026, 7, 25), hours: 10 }),
      finishedSession({ end: new Date(2026, 7, 22), hours: 30 }),
    ];
    const { points, headline } = averageTrend(sessions, NOW);

    expect(points).toHaveLength(8);
    expect(points[7]).toBe(15 * HOUR_MS);
    expect(points[6]).toBe(20 * HOUR_MS);
    expect(points[0]).toBe(10 * HOUR_MS);
    expect(headline).toBe("A média subiu de 10 h para 15 h.");
  });

  test("minutos sem zero a esquerda", () => {
    const sessions = [
      finishedSession({ end: october(18), hours: 15 + 2 / 60 }),
      finishedSession({ end: october(10), hours: 36.5 }),
    ];

    expect(averageTrend(sessions, NOW).headline).toBe(
      "A média caiu de 36 h 30 min para 15 h 2 min.",
    );
  });

  test("media estavel", () => {
    const sessions = [
      finishedSession({ end: october(18), hours: 16 }),
      finishedSession({ end: october(10), hours: 16.25 }),
    ];

    expect(averageTrend(sessions, NOW).headline).toBe("Média estável em 16 h por jejum.");
  });

  test("sem dois pontos nao ha tendencia", () => {
    const sessions = [finishedSession({ end: october(18), hours: 15 })];

    expect(averageTrend(sessions, NOW).headline).toBe("Faça mais jejuns para ver a tendência.");
  });
});

describe("protocolUsage", () => {
  test("agrupa por etiqueta", () => {
    const sessions = [
      finishedSession({ end: october(1), hours: 16, label: "16:8" }),
      finishedSession({ end: october(2), hours: 16, label: "16:8" }),
      finishedSession({ end: october(3), hours: 16, label: "16:8" }),
      finishedSession({ end: october(4), hours: 18, label: "18:6" }),
    ];
    const usage = protocolUsage(sessions);

    expect(usage.headline).toBe("16:8 foi o mais usado: 3 de 4 jejuns.");
    expect(usage.rows.map(({ label, value, ratio }) => [label, value, ratio])).toEqual([
      ["16:8", "3 · 75%", 1],
      ["18:6", "1 · 25%", 1 / 3],
    ]);
  });

  test("um jejum no singular", () => {
    const sessions = [finishedSession({ end: october(1), hours: 16, label: "16:8" })];

    expect(protocolUsage(sessions).headline).toBe("16:8 foi o mais usado: 1 de 1 jejum.");
  });

  test("sem jejuns", () => {
    expect(protocolUsage([])).toEqual({ headline: "Sem jejuns no período.", rows: [] });
  });
});

describe("weekdayGoals", () => {
  const sessions = [
    finishedSession({ end: october(18), hours: 16 }),
    finishedSession({ end: october(11), hours: 16 }),
    finishedSession({ end: october(12), hours: 16 }),
    finishedSession({ end: october(13), hours: 4 }),
  ];

  test("ordem pelo inicio da semana", () => {
    const sunday = weekdayGoals(sessions, "days", "sunday", NOW);
    const monday = weekdayGoals(sessions, "days", "monday", NOW);

    expect(sunday.columns.map((column) => column.label)[0]).toBe("Dom");
    expect(sunday.columns.map((column) => column.value).join("")).toBe("2100000");
    expect(monday.columns.map((column) => column.label)[0]).toBe("Seg");
    expect(monday.columns.map((column) => column.value).join("")).toBe("1000002");
    expect(monday.headline).toBe(sunday.headline);
  });

  test("frase do dia com mais metas", () => {
    expect(weekdayGoals(sessions, "days", "sunday", NOW).headline).toBe(
      "Você atinge a meta mais vezes aos domingos.",
    );
  });

  test("sem metas", () => {
    expect(weekdayGoals([], "days", "sunday", NOW).headline).toBe(
      "Sem metas atingidas no período.",
    );
  });
});

describe("streakInsight", () => {
  test("frases por estado", () => {
    expect(streakInsight({ current: 9, best: 9 })).toBe(
      "Você está no seu recorde: 9 dias seguidos.",
    );
    expect(streakInsight({ current: 2, best: 9 })).toBe("Faltam 8 dias para passar seu recorde.");
    expect(streakInsight({ current: 0, best: 9 })).toBe("Faltam 10 dias para passar seu recorde.");
    expect(streakInsight({ current: 0, best: 0 })).toBe(
      "Complete um jejum para começar uma sequência.",
    );
  });
});

describe("startHours", () => {
  test("faixa de tres horas mais comum", () => {
    const sessions = [
      finishedSession({ end: october(17, 12), hours: 16 }),
      finishedSession({ end: october(16, 11), hours: 16 }),
      finishedSession({ end: october(15, 4), hours: 16 }),
    ];
    const { headline, columns } = startHours(sessions);

    expect(headline).toBe("Você costuma começar entre 18:00 e 21:00.");
    expect(columns).toHaveLength(8);
    expect(columns[6].highlighted).toBe(true);
  });

  test("ultima faixa termina a meia-noite", () => {
    const sessions = [finishedSession({ end: october(17, 14), hours: 16 })];

    expect(startHours(sessions).headline).toBe("Você costuma começar entre 21:00 e 00:00.");
  });
});
