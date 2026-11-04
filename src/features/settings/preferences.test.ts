import { describe, expect, mock, test } from "bun:test";
import { buildCustomProtocol } from "@/features/protocols/custom-protocol";
import type { Protocol } from "@/features/protocols/protocol";
import { activeSession } from "@/features/streak/test-sessions";
import {
  defaultProtocolOptions,
  EMPTY_NAME_ERROR,
  enableReminder,
  goalNotifyAt,
  reminderAction,
  reminderCaption,
  saveName,
  shiftReminderTime,
  toggleGoalNotice,
  updateSettings,
} from "./preferences";
import { DEFAULT_SETTINGS, type Settings } from "./settings";
import type { SettingsRepository } from "./settings-repository";

const NOW = new Date(2026, 9, 18, 18, 13).getTime();

function createSettingsRepository(initial: Partial<Settings> = {}) {
  let current: Settings = { ...DEFAULT_SETTINGS, userName: "Ana", ...initial };
  const repository: SettingsRepository = {
    get: () => current,
    save: (settings) => {
      current = settings;
    },
    subscribe: () => () => undefined,
  };
  return repository;
}

function fixedProtocol(index: number): Protocol {
  return {
    id: `protocol-${index}`,
    label: `${index}:0`,
    levelLabel: "INTERMEDIÁRIO",
    level: "intermediario",
    fastHours: index,
    eatHours: 1,
    iconName: "Clock",
    accent: "indigo",
  };
}

describe("saveName", () => {
  test("grava com trim", () => {
    const settings = createSettingsRepository({ reminderTime: "07:30" });

    expect(saveName(settings, "  Ana Luíza ")).toBeNull();
    expect(settings.get()).toMatchObject({ userName: "Ana Luíza", reminderTime: "07:30" });
  });

  test("vazio mantem o nome salvo", () => {
    const settings = createSettingsRepository();

    expect(saveName(settings, "   ")).toBe(EMPTY_NAME_ERROR);
    expect(settings.get().userName).toBe("Ana");
  });
});

describe("preferences", () => {
  test("protocolo padrao oferece cinco fixos", () => {
    const protocols = [1, 2, 3, 4, 5].map(fixedProtocol);
    const options = defaultProtocolOptions(
      [...protocols, buildCustomProtocol(10, 2)],
      "protocol-3",
    );

    expect(options.map((option) => option.id)).toEqual(protocols.map((protocol) => protocol.id));
    expect(options.filter((option) => option.isSelected).map((option) => option.id)).toEqual([
      "protocol-3",
    ]);
    expect(options[0].level).toBe("Intermediário");
  });

  test("grava frases durante o jejum", () => {
    const settings = createSettingsRepository();

    updateSettings(settings, { showFastingTips: false });

    expect(settings.get()).toMatchObject({ showFastingTips: false, userName: "Ana" });
  });

  test("grava inicio da semana", () => {
    const settings = createSettingsRepository();

    updateSettings(settings, { weekStartsOn: "monday" });

    expect(settings.get().weekStartsOn).toBe("monday");
  });
});

describe("goalNotice", () => {
  test("desligado cancela so o aviso", () => {
    const settings = createSettingsRepository();
    const cancelGoal = mock(() => undefined);
    const scheduleGoal = mock(() => undefined);

    toggleGoalNotice({
      settings,
      enabled: false,
      active: activeSession(new Date(NOW)),
      now: NOW,
      cancelGoal,
      scheduleGoal,
    });

    expect(settings.get().notifyOnGoal).toBe(false);
    expect(cancelGoal).toHaveBeenCalledTimes(1);
    expect(scheduleGoal).not.toHaveBeenCalled();
  });

  test("ligado com jejum ativo agenda o aviso", () => {
    const active = activeSession(new Date(NOW));
    const scheduleGoal = mock(() => undefined);

    toggleGoalNotice({
      settings: createSettingsRepository({ notifyOnGoal: false }),
      enabled: true,
      active,
      now: NOW,
      cancelGoal: () => undefined,
      scheduleGoal,
    });

    expect(scheduleGoal).toHaveBeenCalledWith(active, active.startedAt + active.targetDurationMs);
  });

  test("retomada nao reagenda", () => {
    expect(goalNotifyAt(false, NOW + 1000, NOW)).toBeNull();
    expect(goalNotifyAt(true, NOW - 1000, NOW)).toBeNull();
    expect(goalNotifyAt(true, NOW + 1000, NOW)).toBe(NOW + 1000);
  });
});

describe("reminder", () => {
  test("ligar com permissao agenda", async () => {
    const settings = createSettingsRepository();
    const openSettings = mock(() => undefined);

    const enabled = await enableReminder({
      settings,
      requestPermission: async () => "granted",
      openSettings,
    });

    expect(enabled).toBe(true);
    expect(openSettings).not.toHaveBeenCalled();
    expect(reminderAction(settings.get(), false)).toEqual({ kind: "schedule", time: "20:00" });
    expect(reminderCaption(settings.get())).toBe("Todo dia às 20:00.");
  });

  test("negada abre configuracoes e nao agenda", async () => {
    const settings = createSettingsRepository();
    const openSettings = mock(() => undefined);

    const enabled = await enableReminder({
      settings,
      requestPermission: async () => "denied",
      openSettings,
    });

    expect(enabled).toBe(false);
    expect(openSettings).toHaveBeenCalledTimes(1);
    expect(settings.get().reminderEnabled).toBe(false);
    expect(reminderAction(settings.get(), false)).toEqual({ kind: "cancel" });
    expect(reminderCaption(settings.get())).toBe("Desligado.");
  });

  test("jejum cancela e reagenda", () => {
    const settings = createSettingsRepository({
      reminderEnabled: true,
      reminderTime: "07:30",
    }).get();

    expect(reminderAction(settings, true)).toEqual({ kind: "cancel" });
    expect(reminderAction(settings, false)).toEqual({ kind: "schedule", time: "07:30" });
  });
});

describe("reminderTime", () => {
  test("ajusta de 30 em 30 minutos", () => {
    expect(shiftReminderTime("20:00", -30)).toBe("19:30");
    expect(shiftReminderTime("20:00", 30)).toBe("20:30");
    expect(shiftReminderTime("23:30", 30)).toBe("00:00");
    expect(shiftReminderTime("00:00", -30)).toBe("23:30");
  });
});
