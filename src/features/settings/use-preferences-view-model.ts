import { useCallback, useEffect, useRef, useState } from "react";
import { Keyboard } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSessionFindAll } from "@/features/fasting/use-session-find-all";
import { useProtocolFindAll } from "@/features/protocols/use-protocol-find-all";
import { useRepository } from "@/infra/repositories/repository-context";
import {
  cancelGoalNotification,
  openNotificationSettings,
  requestNotificationPermission,
  scheduleGoalNotification,
} from "@/services/notificationService";
import {
  APP_VERSION,
  defaultProtocolOptions,
  enableReminder,
  reminderCaption,
  saveName,
  shiftReminderTime,
  toggleGoalNotice,
  updateSettings,
} from "./preferences";
import type { WeekStartsOn } from "./settings";
import { useSettingsGet } from "./use-settings-get";
import { normalizeUserName, USER_NAME_MAX_LENGTH } from "./user-name";

const REMINDER_STEP_MINUTES = 30;
const WEEK_OPTIONS: { key: WeekStartsOn; label: string }[] = [
  { key: "sunday", label: "Domingo" },
  { key: "monday", label: "Segunda" },
];

export function usePreferencesViewModel() {
  const router = useRouter();
  const { settings: settingsRepository } = useRepository();
  const settings = useSettingsGet();
  const protocols = useProtocolFindAll();
  const sessions = useSessionFindAll();
  const [name, setName] = useState(settings.userName ?? "");
  const [nameError, setNameError] = useState<string | null>(null);

  const nameRef = useRef(name);
  nameRef.current = name;

  const commitName = useCallback(() => {
    const error = saveName(settingsRepository, nameRef.current);
    setNameError(error);
    if (!error) setName(normalizeUserName(nameRef.current));
  }, [settingsRepository]);

  useFocusEffect(useCallback(() => commitName, [commitName]));

  useEffect(() => {
    const subscription = Keyboard.addListener("keyboardDidHide", commitName);
    return () => subscription.remove();
  }, [commitName]);

  const setNotifyOnGoal = (enabled: boolean) => {
    toggleGoalNotice({
      settings: settingsRepository,
      enabled,
      active: sessions.find((session) => session.status === "active") ?? null,
      now: Date.now(),
      cancelGoal: cancelGoalNotification,
      scheduleGoal: (session, goalAt) =>
        scheduleGoalNotification({
          sessionId: session.id,
          protocolId: session.protocolId,
          protocolLabel: session.protocolLabel,
          goalAt,
        }),
    });
  };

  const setReminderEnabled = (enabled: boolean) => {
    if (enabled) {
      enableReminder({
        settings: settingsRepository,
        requestPermission: requestNotificationPermission,
        openSettings: openNotificationSettings,
      });
    } else {
      updateSettings(settingsRepository, { reminderEnabled: false });
    }
  };

  const shiftReminder = (minutes: number) => {
    updateSettings(settingsRepository, {
      reminderTime: shiftReminderTime(settings.reminderTime, minutes),
    });
  };

  return {
    goBack: () => router.back(),
    name,
    setName,
    nameError,
    maxNameLength: USER_NAME_MAX_LENGTH,
    commitName,
    protocolOptions: defaultProtocolOptions(protocols, settings.defaultProtocolId),
    selectProtocol: (defaultProtocolId: string) =>
      updateSettings(settingsRepository, { defaultProtocolId }),
    showFastingTips: settings.showFastingTips,
    setShowFastingTips: (showFastingTips: boolean) =>
      updateSettings(settingsRepository, { showFastingTips }),
    notifyOnGoal: settings.notifyOnGoal,
    setNotifyOnGoal,
    reminderEnabled: settings.reminderEnabled,
    reminderCaption: reminderCaption(settings),
    reminderTime: settings.reminderTime,
    setReminderEnabled,
    reminderEarlier: () => shiftReminder(-REMINDER_STEP_MINUTES),
    reminderLater: () => shiftReminder(REMINDER_STEP_MINUTES),
    weekOptions: WEEK_OPTIONS,
    weekStartsOn: settings.weekStartsOn,
    selectWeekStart: (weekStartsOn: WeekStartsOn) =>
      updateSettings(settingsRepository, { weekStartsOn }),
    appVersion: APP_VERSION,
  };
}
