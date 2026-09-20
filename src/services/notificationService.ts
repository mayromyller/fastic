import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const CHANNEL_ID = 'fasting-timer';
const NOTIFICATION_ID = 'fasting-progress';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

function formatRemainingTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

async function ensureChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Timer de Jejum',
      importance: Notifications.AndroidImportance.LOW,
      vibrationPattern: [],
      sound: null,
    });
  }
}

export async function requestNotificationPermission() {
  const { status } = await Notifications.requestPermissionsAsync();
  return status;
}

export async function startFastingNotification(
  protocolLabel: string,
  targetMs: number,
) {
  await ensureChannel();

  await Notifications.scheduleNotificationAsync({
    identifier: NOTIFICATION_ID,
    content: {
      title: 'Jejum em andamento',
      body: `${protocolLabel} — ${formatRemainingTime(targetMs)} restante`,
      data: { type: 'fasting-progress' },
      ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {}),
    },
    trigger: null,
  });
}

export async function updateFastingNotification(
  protocolLabel: string,
  elapsedMs: number,
  targetMs: number,
) {
  const remaining = Math.max(targetMs - elapsedMs, 0);

  await Notifications.cancelScheduledNotificationAsync(NOTIFICATION_ID);

  await Notifications.scheduleNotificationAsync({
    identifier: NOTIFICATION_ID,
    content: {
      title: 'Jejum em andamento',
      body: `${protocolLabel} — ${formatRemainingTime(remaining)} restante`,
      data: { type: 'fasting-progress' },
      ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {}),
    },
    trigger: null,
  });
}

export async function cancelFastingNotification() {
  await Notifications.cancelScheduledNotificationAsync(NOTIFICATION_ID);
}
