import { describe, expect, test } from "bun:test";
import { welcomeRedirect } from "./welcome-gate";

describe("welcomeGate", () => {
  test("sem nome vai para boas-vindas", () => {
    expect(welcomeRedirect(null)).toBe("/welcome");
  });

  test("com nome fica no inicio", () => {
    expect(welcomeRedirect("Ana")).toBeNull();
  });
});
