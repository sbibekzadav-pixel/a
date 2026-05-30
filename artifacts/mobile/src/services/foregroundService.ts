import { Platform } from 'react-native';
import type { Session } from '../types';

const CHANNEL_ID = 'running-sessions';
const NOTIF_ID = 'running-sessions-status';

// ─── Setup the Android notification channel for running sessions ───────────────
export async function setupRunningChannel() {
  if (Platform.OS !== 'android') return;
  try {
    const Notifications = await import('expo-notifications');
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Active Sessions',
      importance: Notifications.AndroidImportance.LOW,
      showBadge: false,
      enableLights: false,
      enableVibrate: false,
      sound: null,
    });
  } catch {
    // ignore
  }
}

// ─── Show / update a persistent notification listing active sessions ──────────
export async function updateRunningNotification(sessions: Session[], _now = Date.now()) {
  if (Platform.OS !== 'android') return;
  try {
    const Notifications = await import('expo-notifications');

    if (sessions.length === 0) {
      await Notifications.dismissNotificationAsync(NOTIF_ID).catch(() => undefined);
      return;
    }

    const sessionNames = sessions.map((s) => s.stationName).join(', ');
    const title = `${sessions.length} Active Session${sessions.length > 1 ? 's' : ''}`;

    await Notifications.scheduleNotificationAsync({
      identifier: NOTIF_ID,
      content: {
        title,
        body: sessionNames,
        data: { type: 'running-sessions' },
        sticky: true,
        priority: 'low' as never,
        channelId: CHANNEL_ID,
        autoDismiss: false,
      },
      trigger: null,
    });
  } catch {
    // ignore
  }
}
