import { describe, expect, test } from "bun:test";
import { buildCustomProtocol } from "./custom-protocol";

describe("buildCustomProtocol", () => {
  test("monta o personalizado 18:6", () => {
    expect(buildCustomProtocol(18, 6)).toEqual({
      id: "protocol-6",
      label: "18:6",
      levelLabel: "CRIE O SEU",
      level: "personalizado",
      fastHours: 18,
      eatHours: 6,
      iconName: "SlidersHorizontal",
      accent: "muted",
    });
  });
});
