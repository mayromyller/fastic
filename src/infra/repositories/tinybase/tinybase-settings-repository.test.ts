import { describe, expect, test } from "bun:test";
import { createStore } from "tinybase";
import { DEFAULT_SETTINGS, type Settings } from "@/features/settings/settings";
import { createTinybaseSettingsRepository } from "./tinybase-settings-repository";

const customSettings: Settings = {
  id: "default",
  userName: "Ana",
  defaultProtocolId: "protocol-3",
  showFastingTips: false,
  notifyOnGoal: false,
  reminderEnabled: true,
  reminderTime: "07:30",
  weekStartsOn: "monday",
};

describe("settings repository", () => {
  test("get devolve os padroes sem gravar", () => {
    const store = createStore();
    const repository = createTinybaseSettingsRepository(store);

    expect(repository.get()).toEqual({
      id: "default",
      userName: null,
      defaultProtocolId: "protocol-2",
      showFastingTips: true,
      notifyOnGoal: true,
      reminderEnabled: false,
      reminderTime: "20:00",
      weekStartsOn: "sunday",
    });
    expect(store.getRowCount("settings")).toBe(0);
  });

  test("aplica o padrao campo a campo", () => {
    const store = createStore();
    const repository = createTinybaseSettingsRepository(store);

    store.setRow("settings", "default", { userName: "Ana" });
    expect(repository.get()).toEqual({ ...DEFAULT_SETTINGS, userName: "Ana" });

    store.setRow("settings", "default", { reminderTime: null, reminderEnabled: true });
    expect(repository.get().reminderTime).toBe("20:00");
    expect(repository.get().reminderEnabled).toBe(true);

    store.setRow("settings", "default", { userName: null, weekStartsOn: "monday" });
    expect(repository.get().userName).toBeNull();
    expect(repository.get().weekStartsOn).toBe("monday");
  });

  test("linha com todas as celulas nulas devolve os padroes", () => {
    const store = createStore();
    const repository = createTinybaseSettingsRepository(store);

    store.setRow("settings", "default", {
      userName: null,
      defaultProtocolId: null,
      showFastingTips: null,
      notifyOnGoal: null,
      reminderEnabled: null,
      reminderTime: null,
      weekStartsOn: null,
    });

    expect(repository.get()).toEqual(DEFAULT_SETTINGS);
  });

  test("subscribe avisa no save e para ao cancelar", () => {
    const repository = createTinybaseSettingsRepository(createStore());
    let calls = 0;
    const unsubscribe = repository.subscribe(() => {
      calls++;
    });

    repository.save(customSettings);
    expect(calls).toBe(1);

    unsubscribe();
    repository.save({ ...customSettings, userName: "Bia" });
    expect(calls).toBe(1);
  });
});
