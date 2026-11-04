import { describe, expect, test } from "bun:test";
import { finishedSession } from "@/features/streak/test-sessions";
import { toHistoryRow } from "./history-row";

const NOW = new Date(2026, 9, 18, 18, 13).getTime();

describe("historyRow", () => {
  test("usa a etiqueta da sessao", () => {
    const session = finishedSession({ end: new Date(2026, 9, 2, 14), hours: 18, label: "18:6" });

    expect(toHistoryRow(session, NOW).protocolLabel).toBe("18:6");
  });

  test("resultado meta atingida e interrompido", () => {
    const met = toHistoryRow(finishedSession({ end: new Date(2026, 9, 18, 8), hours: 16 }), NOW);
    const interrupted = toHistoryRow(
      finishedSession({ end: new Date(2026, 9, 18, 8), hours: 9 }),
      NOW,
    );

    expect(met).toMatchObject({ statusText: "Meta atingida", tone: "met" });
    expect(interrupted).toMatchObject({ statusText: "Interrompido", tone: "interrupted" });
  });

  test("o dia vem do fim do jejum", () => {
    const session = finishedSession({ end: new Date(2026, 9, 18, 1), hours: 16 });

    expect(toHistoryRow(session, NOW)).toMatchObject({ day: "18", dayCaption: "hoje" });
  });
});
