import { Platform } from 'react-native';

let soundObject: unknown = null;

// ─── Configure alarms at app startup ─────────────────────────────────────────
export async function configureAlarms() {
  if (Platform.OS === 'web') return;
  try {
    const Notifications = await import('expo-notifications');
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;

    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });

    // Configure audio session so alarm plays even in silent mode
    const { Audio } = await import('expo-av');
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      staysActiveInBackground: true,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: false,
      playThroughEarpieceAndroid: false,
    });
  } catch {
    // ignore — device may not support notifications
  }
}

// ─── Schedule a notification for when a session limit expires ─────────────────
export async function scheduleSessionAlarm(sessionId: string, stationName: string, limitMinutes: number) {
  if (Platform.OS === 'web') return;
  try {
    const Notifications = await import('expo-notifications');

    // Cancel any existing alarm for this session first
    await Notifications.cancelScheduledNotificationAsync(`alarm-${sessionId}`).catch(() => undefined);

    await Notifications.scheduleNotificationAsync({
      identifier: `alarm-${sessionId}`,
      content: {
        title: '⏰ Time\'s Up!',
        body: `${stationName} session has ended`,
        sound: 'alarm.wav',
        data: { sessionId, type: 'session-alarm' },
        priority: 'high' as never,
      },
      trigger: {
        type: 'timeInterval' as never,
        seconds: limitMinutes * 60,
        repeats: false,
      } as never,
    });
  } catch {
    // ignore
  }
}

// ─── Cancel a scheduled alarm ─────────────────────────────────────────────────
export async function cancelSessionAlarm(sessionId: string) {
  if (Platform.OS === 'web') return;
  try {
    const Notifications = await import('expo-notifications');
    await Notifications.cancelScheduledNotificationAsync(`alarm-${sessionId}`);
  } catch {
    // ignore
  }
}

// ─── Ring the alarm in-app (looping sound) ────────────────────────────────────
export async function ringAlarm() {
  if (Platform.OS === 'web') return;
  try {
    const { Audio } = await import('expo-av');

    // Stop any existing sound
    if (soundObject) {
      try {
        const existing = soundObject as { stopAsync: () => Promise<void>; unloadAsync: () => Promise<void> };
        await existing.stopAsync();
        await existing.unloadAsync();
      } catch {}
      soundObject = null;
    }

    const { sound } = await Audio.Sound.createAsync(
      require('../../assets/sounds/alarm.wav'),
      {
        isLooping: true,
        volume: 1.0,
        shouldPlay: true,
      }
    );
    soundObject = sound;
    await sound.playAsync();
  } catch {
    // ignore sound errors — alarm notification was already sent
  }
}

// ─── Stop the in-app alarm sound ─────────────────────────────────────────────
export async function stopAlarm() {
  if (Platform.OS === 'web') return;
  try {
    if (soundObject) {
      const sound = soundObject as { stopAsync: () => Promise<void>; unloadAsync: () => Promise<void> };
      await sound.stopAsync();
      await sound.unloadAsync();
      soundObject = null;
    }
  } catch {
    soundObject = null;
  }
}
