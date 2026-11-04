import { describe, expect, test } from "bun:test";
import { HOUR_MS } from "@/features/streak/test-sessions";
import { finishedMessage } from "./fast-message";

describe("fastMessage", () => {
  test("encerrado antes da meta", () => {
    const elapsedMs = 4 * HOUR_MS + 10 * 60_000;

    expect(finishedMessage(elapsedMs, 16 * HOUR_MS)).toBe(
      "Parabéns: você ficou 4 h 10 min em jejum, 26% da meta.",
    );
  });

  test("meta atingida", () => {
    expect(finishedMessage(16 * HOUR_MS, 16 * HOUR_MS)).toBe(
      "Parabéns: você completou 16 h de jejum. Sua janela de alimentação está aberta.",
    );
  });
});
