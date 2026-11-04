import { describe, expect, test } from "bun:test";
import type { Session } from "@/features/fasting/session";
import { toHistoryRow } from "./history-row";

const HOUR_MS = 3_600_000;

function buildSession(overrides: Partial<Session> = {}): Session {
  return {
    id: "session-1",
    protocolId: "protocol-6",
    protocolLabel: "18:6",
    startedAt: new Date(2026, 9, 1, 20).getTime(),
    endedAt: new Date(2026, 9, 2, 14).getTime(),
    targetDurationMs: 18 * HOUR_MS,
    actualDurationMs: 18 * HOUR_MS,
    status: "completed",
    ...overrides,
  };
}

describe("toHistoryRow", () => {
  test("usa a etiqueta da sessao", () => {
    expect(toHistoryRow.length).toBe(1);
    expect(toHistoryRow(buildSession()).protocolLabel).toBe("18:6");
  });

  test("mantem status e tom das 3 situacoes", () => {
    const interrupted = toHistoryRow(
      buildSession({ status: "interrupted", actualDurationMs: 9 * HOUR_MS }),
    );
    expect(interrupted.statusText).toBe("Interrompido");
    expect(interrupted.tone).toBe("interrupted");

    const met = toHistoryRow(buildSession());
    expect(met.statusText).toBe("Meta atingida");
    expect(met.tone).toBe("met");

    const below = toHistoryRow(buildSession({ actualDurationMs: 9 * HOUR_MS }));
    expect(below.statusText).toBe("50% da meta");
    expect(below.tone).toBe("below");
  });

  test("interrompido na meta continua interrompido", () => {
    const row = toHistoryRow(buildSession({ status: "interrupted" }));

    expect(row.statusText).toBe("Interrompido");
    expect(row.tone).toBe("interrupted");
  });
});
