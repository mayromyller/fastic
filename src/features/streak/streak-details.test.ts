import { describe, expect, test } from "bun:test";
import { activeSession } from "./test-sessions";
import { dayNumber } from "./session-days";
import type { StreakRun, StreakSummary } from "./streak";
import {
  bestStreak,
  milestoneList,
  streakCta,
  streakFlame,
  streakHistory,
  streakMessage,
} from "./streak-details";

const NOW = new Date(2026, 9, 18, 18, 13).getTime();

function run(start: Date, end: Date): StreakRun {
  const first = dayNumber(start.getTime());
  const last = dayNumber(end.getTime());
  return { start: first, end: last, length: last - first + 1 };
}

const SEPTEMBER = run(new Date(2026, 8, 10), new Date(2026, 8, 18));
const OCTOBER = run(new Date(2026, 9, 17), new Date(2026, 9, 18));
const SINGLE = run(new Date(2026, 9, 3), new Date(2026, 9, 3));

function summary(overrides: Partial<StreakSummary> = {}): StreakSummary {
  return { current: 2, best: 9, doneToday: true, hasRuns: true, ...overrides };
}

describe("streakMessage", () => {
  test("hoje feito", () => {
    expect(streakMessage(summary(), [SEPTEMBER, OCTOBER], NOW)).toEqual({
      title: "Jejum de hoje feito.",
      body: "Complete um jejum amanhã para chegar a 3 dias.",
    });
  });

  test("hoje pendente", () => {
    expect(streakMessage(summary({ doneToday: false }), [SEPTEMBER, OCTOBER], NOW)).toEqual({
      title: "Falta o jejum de hoje.",
      body: "Você tem 5 h 47 min até o fim do dia para chegar a 3 dias.",
    });
  });

  test("sequencia terminada", () => {
    const ended = run(new Date(2026, 9, 11), new Date(2026, 9, 14));

    expect(
      streakMessage(summary({ current: 0, doneToday: false }), [SEPTEMBER, ended], NOW),
    ).toEqual({
      title: "Sua sequência de 4 dias terminou em 14 de out.",
      body: "Um jejum completo hoje começa outra. Seu recorde é de 9 dias.",
    });
  });

  test("sem nenhuma sequencia", () => {
    const empty = summary({ current: 0, best: 0, doneToday: false, hasRuns: false });

    expect(streakMessage(empty, [], NOW).title).toBe(
      "Sua sequência começa no primeiro jejum completo.",
    );
  });
});

describe("bestStreak", () => {
  test("falta para passar o recorde", () => {
    expect(bestStreak(summary(), [SEPTEMBER, OCTOBER])).toEqual({
      value: "9",
      unit: "dias",
      range: "10 a 18 de set.",
      message: "Faltam 8 dias para passar seu recorde.",
      filled: 2,
      total: 9,
    });
  });

  test("no recorde", () => {
    const record = bestStreak(summary({ current: 9 }), [SEPTEMBER]);

    expect(record?.message).toBe("Você está no seu recorde. Cada dia a mais é um recorde novo.");
  });

  test("sequencia zerada", () => {
    const record = bestStreak(summary({ current: 0 }), [SEPTEMBER]);

    expect(record?.message).toBe("Comece hoje para buscar este número de novo.");
    expect(record?.filled).toBe(0);
  });

  test("sem sequencia nao tem recorde", () => {
    expect(bestStreak(summary({ current: 0, best: 0 }), [])).toBeNull();
  });
});

describe("milestones", () => {
  test("conquistado no enesimo dia", () => {
    const { items } = milestoneList([SEPTEMBER, OCTOBER], 2);

    expect(items[0]).toMatchObject({ state: "done", caption: "Conquistado em 12 de set." });
    expect(items[1]).toMatchObject({ state: "done", caption: "Conquistado em 16 de set." });
  });

  test("proximo e bloqueado", () => {
    const list = milestoneList([SEPTEMBER, OCTOBER], 2);

    expect(list.items[2]).toMatchObject({
      name: "Ritmo",
      state: "next",
      caption: "Próximo · faltam 12 dias",
    });
    expect(list.items[3]).toMatchObject({ state: "locked", caption: "Bloqueado" });
    expect(list.header).toBe("2 de 6 conquistados · próximo: ritmo, faltam 12 dias");
    expect([list.filled, list.total]).toEqual([2, 14]);
  });

  test("todos conquistados", () => {
    const long = run(new Date(2026, 0, 1), new Date(2026, 9, 18));
    const list = milestoneList([long], long.length);

    expect(list.header).toBe("6 de 6 conquistados");
    expect(list.items.every((item) => item.state === "done")).toBe(true);
  });

  test("falta um dia no singular", () => {
    const two = run(new Date(2026, 9, 17), new Date(2026, 9, 18));

    expect(milestoneList([two], 2).items[0].caption).toBe("Próximo · falta 1 dia");
  });
});

describe("streakHistory", () => {
  test("lista de dois dias ou mais com etiquetas", () => {
    const rows = streakHistory([SEPTEMBER, SINGLE, OCTOBER], 2);

    expect(rows.map(({ title, range, tag }) => [title, range, tag])).toEqual([
      ["2 dias", "17 a 18 de out.", "Atual"],
      ["9 dias", "10 a 18 de set.", "Recorde"],
    ]);
  });

  test("atual e recorde juntos", () => {
    expect(streakHistory([OCTOBER], 2)[0].tag).toBe("Atual · recorde");
  });

  test("sequencia terminada nao e atual", () => {
    expect(streakHistory([SEPTEMBER, OCTOBER], 0)[0].tag).toBe("");
  });
});

describe("streakFlame", () => {
  test("ativa acima de zero", () => {
    expect(streakFlame(1)).toBe("active");
    expect(streakFlame(0)).toBe("idle");
  });
});

describe("streakCta", () => {
  test("botao por estado", () => {
    expect(streakCta(true, null)).toBeNull();
    expect(streakCta(false, null)).toEqual({ label: "Escolher jejum", href: "/protocol" });
    expect(streakCta(false, activeSession(new Date(NOW)))).toEqual({
      label: "Ver jejum em andamento",
      href: { pathname: "/active-fast", params: { protocolId: "protocol-2" } },
    });
  });
});
