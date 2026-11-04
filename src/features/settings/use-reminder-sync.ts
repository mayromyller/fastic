import { useEffect } from "react";
import { useSessionFindAll } from "@/features/fasting/use-session-find-all";
import { cancelReminder, scheduleReminder } from "@/services/notificationService";
import { reminderAction } from "./preferences";
import { useSettingsGet } from "./use-settings-get";

export function useReminderSync() {
  const settings = useSettingsGet();
  const sessions = useSessionFindAll();
  const isFasting = sessions.some((session) => session.status === "active");
  const action = reminderAction(settings, isFasting);
  const time = action.kind === "schedule" ? action.time : null;

  useEffect(() => {
    if (time) scheduleReminder(time);
    else cancelReminder();
  }, [time]);
}
