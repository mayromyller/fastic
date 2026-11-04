import { describe, expect, test } from "bun:test";
import { normalizeUserName } from "./user-name";

describe("normalizeUserName", () => {
  test("somente espacos fica vazio", () => {
    expect(normalizeUserName("   ")).toBe("");
  });

  test("remove espacos das pontas", () => {
    expect(normalizeUserName("  Ana Luíza ")).toBe("Ana Luíza");
  });
});
