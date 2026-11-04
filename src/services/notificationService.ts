import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import FastingNotification from "../../modules/fasting-notification";

const GOAL_CHANNEL_ID = "fasting-goal";
const GOAL_NOTIFICATION_ID = "fasting-goal";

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
}

// Notificação fixa com o tempo restante (cronômetro nativo) + aviso agendado para quando a meta for atingida.
// As duas usam id fixo: chamar de novo substitui, sem duplicar.
export async function startFastingNotification({
  sessionId,
  protocolId,
  protocolLabel,
  startedAt,
  targetMs,
}: FastingNotificationInput) {
  const endsAt = startedAt + targetMs;
  const path = activeFastPath(protocolId, sessionId);

  await FastingNotification.showOngoing({
    title: "Jejum em andamento",
    body: `${protocolLabel} · restante até a meta`,
    endsAt,
    deepLink: `fastic:/${path}`,
  });

  if (endsAt <= Date.now()) return;

  await ensureGoalChannel();
  await Notifications.scheduleNotificationAsync({
    identifier: GOAL_NOTIFICATION_ID,
    content: {
      title: "Meta atingida",
      body: `Você completou o jejum ${protocolLabel}. Sua janela de alimentação está aberta.`,
      data: { url: path },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: endsAt,
      channelId: GOAL_CHANNEL_ID,
    },
  });
}

export async function cancelFastingNotification() {
  await FastingNotification.cancelOngoing();
  await Notifications.cancelScheduledNotificationAsync(GOAL_NOTIFICATION_ID);
}

export async function finishFastingNotification() {
  await FastingNotification.cancelOngoing();
}
