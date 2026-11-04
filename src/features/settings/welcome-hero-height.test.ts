import { describe, expect, test } from "bun:test";
import { welcomeHeroHeight } from "./welcome-hero-height";

describe("welcomeHeroHeight", () => {
  test("sem teclado mantem 340", () => {
    expect(welcomeHeroHeight({ windowHeight: 881, verticalInsets: 54, keyboardHeight: 0 })).toBe(
      340,
    );
  });

  test("com teclado abre espaco para o formulario", () => {
    expect(welcomeHeroHeight({ windowHeight: 881, verticalInsets: 54, keyboardHeight: 300 })).toBe(
      199,
    );
  });

  test("tela pequena nunca fica negativa", () => {
    expect(welcomeHeroHeight({ windowHeight: 640, verticalInsets: 54, keyboardHeight: 300 })).toBe(
      0,
    );
  });

  test("teclado baixo nao passa de 340", () => {
    expect(welcomeHeroHeight({ windowHeight: 1200, verticalInsets: 54, keyboardHeight: 100 })).toBe(
      340,
    );
  });
});
