import { describe, expect, mock, test } from "bun:test";
import { completeWelcome } from "./complete-welcome";
import { DEFAULT_SETTINGS, type Settings } from "./settings";
import type { SettingsRepository } from "./settings-repository";

function createSettingsRepository() {
  let current: Settings = { ...DEFAULT_SETTINGS, reminderTime: "07:30" };
  const repository: SettingsRepository = {
    get: () => current,
    save: (settings) => {
      current = settings;
    },
    subscribe: () => () => undefined,
  };
  return repository;
}

describe("completeWelcome", () => {
  test("grava o nome e pede permissao uma vez", async () => {
    const settings = createSettingsRepository();
    const requestPermission = mock(async () => "granted");

    const saved = await completeWelcome({ settings, rawName: "  Ana Luíza ", requestPermission });

    expect(saved).toBe(true);
    expect(settings.get().userName).toBe("Ana Luíza");
    expect(settings.get().reminderTime).toBe("07:30");
    expect(requestPermission).toHaveBeenCalledTimes(1);
  });

  test("grava o nome quando o pedido de permissao falha", async () => {
    const settings = createSettingsRepository();
    const requestPermission = mock(async () => {
      throw new Error("sem permissão");
    });

    const saved = await completeWelcome({ settings, rawName: "Ana", requestPermission });

    expect(saved).toBe(true);
    expect(settings.get().userName).toBe("Ana");
  });

  test("nome vazio nao grava nem pede permissao", async () => {
    const settings = createSettingsRepository();
    const requestPermission = mock(async () => "granted");

    const saved = await completeWelcome({ settings, rawName: "   ", requestPermission });

    expect(saved).toBe(false);
    expect(settings.get().userName).toBeNull();
    expect(requestPermission).not.toHaveBeenCalled();
  });
});
