import { describe, expect, test } from "bun:test";
import { activeSession, finishedSession } from "@/features/streak/test-sessions";
import {
  greeting,
  heroState,
  historyCard,
  homeCta,
  lastFourteenDays,
  metricsCard,
} from "./home-summary";

const NOW = new Date(2026, 9, 18, 18, 13).getTime();
const endedAt = (end: Date) => heroState([finishedSession({ end, hours: 16 })], null, NOW);

describe("greeting", () => {
  test("usa so o primeiro nome", () => {
    expect(greeting("Ana Luíza")).toBe("Olá, Ana");
  });
});

describe("heroState", () => {
  test("jejum ativo traz tempo percentual e restante", () => {
    const start = new Date(NOW - (11 * 60 + 42) * 60_000);
    const active = activeSession(start);

    const hero = heroState([active], active, NOW);

    expect(hero.label).toBe("Em jejum");
    expect(hero.title).toBe("Em jejum há 11 h 42 min");
    expect(hero.subtitle).toBe("16:8 · 73% da meta · faltam 4 h 18 min.");
    expect(hero.progress).toBeCloseTo(0.73125);
  });

  test("sem sessoes mostra primeiro jejum", () => {
    const hero = heroState([], null, NOW);

    expect(hero.label).toBe("Agora");
    expect(hero.title).toBe("Seu primeiro jejum");
    expect(hero.subtitle).toBe("Escolha um protocolo para começar. Seu progresso aparece aqui.");
  });

  test("fim hoje", () => {
    const hero = endedAt(new Date(2026, 9, 18, 18, 12));

    expect(hero.title).toBe("Janela aberta");
    expect(hero.subtitle).toBe("Seu último jejum terminou hoje às 18:12.");
  });

  test("fim ontem", () => {
    expect(endedAt(new Date(2026, 9, 17, 18, 12)).subtitle).toBe(
      "Seu último jejum terminou ontem às 18:12.",
    );
  });

  test("fim em data", () => {
    expect(endedAt(new Date(2026, 9, 3, 18, 12)).subtitle).toBe(
      "Seu último jejum terminou 3 de out. às 18:12.",
    );
  });
});

describe("historyCard", () => {
  test("duracao e legenda do ultimo jejum", () => {
    const sessions = [
      finishedSession({ end: new Date(2026, 9, 18, 18, 12), hours: 16.2 }),
      finishedSession({ end: new Date(2026, 9, 2, 18), hours: 16 }),
      finishedSession({ end: new Date(2026, 8, 30, 18), hours: 16 }),
    ];

    expect(historyCard(sessions, NOW)).toEqual({
      value: "16 h 12 min",
      unit: "",
      caption: "Último jejum · hoje · 2 jejuns este mês",
    });
  });

  test("vazio", () => {
    expect(historyCard([], NOW)).toEqual({
      value: "0",
      unit: "jejuns",
      caption: "Seus jejuns ficam guardados aqui, dia a dia.",
    });
  });
});

describe("lastFourteenDays", () => {
  test("marca meta parcial e hoje", () => {
    const days = lastFourteenDays(
      [
        finishedSession({ end: new Date(2026, 9, 17, 18), hours: 16 }),
        finishedSession({ end: new Date(2026, 9, 16, 18), hours: 8 }),
      ],
      NOW,
    );

    expect(days).toHaveLength(14);
    expect(days.at(-1)).toEqual({ state: "empty", isToday: true });
    expect(days.at(-2)).toEqual({ state: "met", isToday: false });
    expect(days.at(-3)).toEqual({ state: "partial", isToday: false });
    expect(days.at(-4)).toEqual({ state: "empty", isToday: false });
  });
});

describe("metricsCard", () => {
  test("conta dias na janela de 30 dias", () => {
    const sessions = [
      finishedSession({ end: new Date(2026, 9, 18, 18), hours: 16 }),
      finishedSession({ end: new Date(2026, 9, 18, 19), hours: 16 }),
      finishedSession({ end: new Date(2026, 9, 10, 18), hours: 16 }),
      finishedSession({ end: new Date(2026, 9, 9, 18), hours: 8 }),
    ];

    const card = metricsCard(sessions, NOW);

    expect(card.value).toBe("2/30");
    expect(card.caption).toBe("com meta atingida nos últimos 30 dias");
    expect(card.bars).toHaveLength(14);
  });

  test("limite da janela de 30 dias", () => {
    const inside = finishedSession({ end: new Date(2026, 8, 19, 18), hours: 16 });
    const outside = finishedSession({ end: new Date(2026, 8, 18, 18), hours: 16 });

    expect(metricsCard([inside, outside], NOW).value).toBe("1/30");
    expect(metricsCard([outside], NOW).value).toBe("0");
  });

  test("vazio", () => {
    expect(metricsCard([], NOW)).toMatchObject({
      value: "0",
      caption: "Gráficos de horas, protocolos e horários depois do primeiro jejum",
    });
  });
});

describe("homeCta", () => {
  test("sem jejum ativo vai para protocolo", () => {
    expect(homeCta(null)).toEqual({ label: "Escolher jejum", href: "/protocol" });
  });

  test("com jejum ativo vai para o jejum", () => {
    expect(homeCta(activeSession(new Date(NOW)))).toEqual({
      label: "Ver jejum em andamento",
      href: { pathname: "/active-fast", params: { protocolId: "protocol-2" } },
    });
  });
});
