import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { Linking, Platform } from "react-native";
import FastingNotification from "../../modules/fasting-notification";

const GOAL_CHANNEL_ID = "fasting-goal";
const GOAL_NOTIFICATION_ID = "fasting-goal";
const REMINDER_CHANNEL_ID = "fasting-reminder";
const REMINDER_NOTIFICATION_ID = "fasting-reminder";
const ANDROID_PACKAGE = Constants.expoConfig?.android?.package ?? "br.com.mmdev.fastic";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export const activeFastPath = (protocolId: string, sessionId: string) =>
  `/active-fast?protocolId=${encodeURIComponent(protocolId)}&sessionId=${encodeURIComponent(sessionId)}`;

async function ensureGoalChannel() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(GOAL_CHANNEL_ID, {
      name: "Meta de jejum",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}

export async function requestNotificationPermission() {
  const { status } = await Notifications.requestPermissionsAsync();
  return status;
}

interface FastingNotificationInput {
  sessionId: string;
  protocolId: string;
  protocolLabel: string;
  startedAt: number;
  targetMs: number;
  goalAt: number | null;
}

// Notificação fixa com o tempo restante (cronômetro nativo) + aviso agendado para quando a meta for atingida.
// As duas usam id fixo: chamar de novo substitui, sem duplicar.
export async function startFastingNotification({
  sessionId,
  protocolId,
  protocolLabel,
  startedAt,
  targetMs,
  goalAt,
}: FastingNotificationInput) {
  await FastingNotification.showOngoing({
    title: "Jejum em andamento",
    body: `${protocolLabel} · restante até a meta`,
    endsAt: startedAt + targetMs,
    deepLink: `fastic:/${activeFastPath(protocolId, sessionId)}`,
  });

  if (goalAt !== null)
    await scheduleGoalNotification({ sessionId, protocolId, protocolLabel, goalAt });
}

interface GoalNotificationInput {
  sessionId: string;
  protocolId: string;
  protocolLabel: string;
  goalAt: number;
}

export async function scheduleGoalNotification({
  sessionId,
  protocolId,
  protocolLabel,
  goalAt,
}: GoalNotificationInput) {
  await ensureGoalChannel();
  await Notifications.scheduleNotificationAsync({
    identifier: GOAL_NOTIFICATION_ID,
    content: {
      title: "Meta atingida",
      body: `Você completou o jejum ${protocolLabel}. Sua janela de alimentação está aberta.`,
      data: { url: activeFastPath(protocolId, sessionId) },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: goalAt,
      channelId: GOAL_CHANNEL_ID,
    },
  });
}

export async function cancelGoalNotification() {
  await Notifications.cancelScheduledNotificationAsync(GOAL_NOTIFICATION_ID);
}

export async function cancelFastingNotification() {
  await FastingNotification.cancelOngoing();
  await cancelGoalNotification();
}

export async function finishFastingNotification() {
  await FastingNotification.cancelOngoing();
}

export async function scheduleReminder(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
      name: "Lembrete de jejum",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  await Notifications.scheduleNotificationAsync({
    identifier: REMINDER_NOTIFICATION_ID,
    content: { title: "Hora do jejum", body: "Toque para começar o jejum de hoje." },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: REMINDER_CHANNEL_ID,
    },
  });
}

export async function cancelReminder() {
  await Notifications.cancelScheduledNotificationAsync(REMINDER_NOTIFICATION_ID);
}

export function openNotificationSettings() {
  return Linking.sendIntent("android.settings.APP_NOTIFICATION_SETTINGS", [
    { key: "android.provider.extra.APP_PACKAGE", value: ANDROID_PACKAGE },
  ]);
}
