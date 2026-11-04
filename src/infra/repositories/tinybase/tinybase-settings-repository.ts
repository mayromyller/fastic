import type { Row, Store } from "tinybase";
import { DEFAULT_SETTINGS, SETTINGS_ID, type Settings } from "@/features/settings/settings";
import type { SettingsRepository } from "@/features/settings/settings-repository";

const TABLE = "settings";

const toSettings = (row: Row): Settings => {
  const cells = row as Partial<Record<keyof Settings, unknown>>;
  return {
    id: SETTINGS_ID,
    userName: (cells.userName as string | null | undefined) ?? DEFAULT_SETTINGS.userName,
    defaultProtocolId:
      (cells.defaultProtocolId as string | null | undefined) ?? DEFAULT_SETTINGS.defaultProtocolId,
    showFastingTips: Boolean(cells.showFastingTips ?? DEFAULT_SETTINGS.showFastingTips),
    notifyOnGoal: Boolean(cells.notifyOnGoal ?? DEFAULT_SETTINGS.notifyOnGoal),
    reminderEnabled: Boolean(cells.reminderEnabled ?? DEFAULT_SETTINGS.reminderEnabled),
    reminderTime:
      (cells.reminderTime as string | null | undefined) ?? DEFAULT_SETTINGS.reminderTime,
    weekStartsOn:
      (cells.weekStartsOn as Settings["weekStartsOn"] | null | undefined) ??
      DEFAULT_SETTINGS.weekStartsOn,
  };
};

export function createTinybaseSettingsRepository(store: Store): SettingsRepository {
  return {
    get: () => toSettings(store.getRow(TABLE, SETTINGS_ID)),
    save: ({ id, ...row }) => {
      store.setRow(TABLE, id, row);
    },
    subscribe: (onChange) => {
      const listenerId = store.addTableListener(TABLE, () => onChange());
      return () => {
        store.delListener(listenerId);
      };
    },
  };
}
