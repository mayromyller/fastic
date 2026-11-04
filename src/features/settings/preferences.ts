import type { Session } from "@/features/fasting/session";
import { CUSTOM_PROTOCOL_ID } from "@/features/protocols/custom-protocol";
import type { Protocol } from "@/features/protocols/protocol";
import { pad, sentenceCase } from "@/utils/format";
import type { Settings } from "./settings";
import type { SettingsRepository } from "./settings-repository";
import { normalizeUserName } from "./user-name";

const DAY_MINUTES = 24 * 60;

export const APP_VERSION = "2.0";
export const EMPTY_NAME_ERROR = "Digite um nome para salvar.";

export function saveName(settings: SettingsRepository, rawName: string) {
  const userName = normalizeUserName(rawName);
  if (!userName) return EMPTY_NAME_ERROR;

  settings.save({ ...settings.get(), userName });
  return null;
}

export function updateSettings(settings: SettingsRepository, patch: Partial<Settings>) {
  settings.save({ ...settings.get(), ...patch });
}

export function defaultProtocolOptions(protocols: Protocol[], defaultProtocolId: string) {
  return protocols
    .filter((protocol) => protocol.id !== CUSTOM_PROTOCOL_ID)
    .map((protocol) => ({
      id: protocol.id,
      label: protocol.label,
      level: sentenceCase(protocol.levelLabel),
      isSelected: protocol.id === defaultProtocolId,
    }));
}

export function shiftReminderTime(time: string, minutes: number) {
  const [hours, mins] = time.split(":").map(Number);
  const total = (hours * 60 + mins + minutes + DAY_MINUTES) % DAY_MINUTES;
  return `${pad(total / 60)}:${pad(total % 60)}`;
}

export function reminderCaption({ reminderEnabled, reminderTime }: Settings) {
  return reminderEnabled ? `Todo dia às ${reminderTime}.` : "Desligado.";
}

interface EnableReminderInput {
  settings: SettingsRepository;
  requestPermission: () => Promise<string>;
  openSettings: () => unknown;
}

export async function enableReminder({
  settings,
  requestPermission,
  openSettings,
}: EnableReminderInput) {
  const status = await requestPermission();
  if (status !== "granted") {
    openSettings();
    return false;
  }
  updateSettings(settings, { reminderEnabled: true });
  return true;
}

export function reminderAction({ reminderEnabled, reminderTime }: Settings, isFasting: boolean) {
  if (reminderEnabled && !isFasting) return { kind: "schedule" as const, time: reminderTime };
  return { kind: "cancel" as const };
}

export function goalNotifyAt(notifyOnGoal: boolean, goalAt: number, now: number) {
  return notifyOnGoal && goalAt > now ? goalAt : null;
}

interface ToggleGoalNoticeInput {
  settings: SettingsRepository;
  enabled: boolean;
  active: Session | null;
  now: number;
  cancelGoal: () => unknown;
  scheduleGoal: (session: Session, goalAt: number) => unknown;
}

export function toggleGoalNotice({
  settings,
  enabled,
  active,
  now,
  cancelGoal,
  scheduleGoal,
}: ToggleGoalNoticeInput) {
  updateSettings(settings, { notifyOnGoal: enabled });
  if (!enabled) {
    cancelGoal();
    return;
  }
  if (!active) return;
  const goalAt = goalNotifyAt(true, active.startedAt + active.targetDurationMs, now);
  if (goalAt !== null) scheduleGoal(active, goalAt);
}
