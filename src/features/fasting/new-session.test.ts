import { describe, expect, test } from "bun:test";
import { buildCustomProtocol } from "@/features/protocols/custom-protocol";
import type { Protocol } from "@/features/protocols/protocol";
import { buildNewSession } from "./new-session";

const protocol16x8: Protocol = {
  id: "protocol-2",
  label: "16:8",
  levelLabel: "INTERMEDIÁRIO",
  level: "intermediario",
  fastHours: 16,
  eatHours: 8,
  iconName: "Clock",
  accent: "indigo",
};

describe("buildNewSession", () => {
  test("monta a sessao ativa com a etiqueta", () => {
    expect(buildNewSession(protocol16x8, 1000)).toEqual({
      id: "session-1000",
      protocolId: "protocol-2",
      protocolLabel: "16:8",
      startedAt: 1000,
      endedAt: null,
      targetDurationMs: 57_600_000,
      actualDurationMs: null,
      status: "active",
    });
  });

  test("personalizado com 0 h usa 16 h", () => {
    const session = buildNewSession(buildCustomProtocol(0, 0), 1000);

    expect(session.targetDurationMs).toBe(57_600_000);
  });
});
