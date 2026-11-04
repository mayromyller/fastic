export type WeekStartsOn = "sunday" | "monday";

export const SETTINGS_ID = "default";

export interface Settings {
  id: typeof SETTINGS_ID;
  userName: string | null;
  defaultProtocolId: string;
  showFastingTips: boolean;
  notifyOnGoal: boolean;
  reminderEnabled: boolean;
  reminderTime: string;
  weekStartsOn: WeekStartsOn;
}

export const DEFAULT_SETTINGS: Settings = {
  id: SETTINGS_ID,
  userName: null,
  defaultProtocolId: "protocol-2",
  showFastingTips: true,
  notifyOnGoal: true,
  reminderEnabled: false,
  reminderTime: "20:00",
  weekStartsOn: "sunday",
};
