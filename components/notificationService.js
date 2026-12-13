
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

const REMINDER_KEY = '@heart_rate/reminders_enabled';
const INTERVAL_SECONDS =  60;

// Control how notifications appear while the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Create Android notification channel
export async function setupNotificationChannel() {
  await Notifications.setNotificationChannelAsync('heart-reminders', {
    name: 'Heart Rate Reminders',
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'default',
    vibrationPattern: [0, 250, 250, 250],
  });
}

// Request notification permission
export async function requestNotificationPermission() {
  await setupNotificationChannel();

  let permission = await Notifications.getPermissionsAsync();

  if (!permission.granted) {
    permission = await Notifications.requestPermissionsAsync();
  }

  return permission.granted;
}

// Schedule a repeating reminder every 2 hours
export async function scheduleHeartReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();

  await Notifications.scheduleNotificationAsync({
    content: {
      title: '❤️ Heart Rate Monitor',
      body: 'Time to check your heart rate! Take a moment to monitor your health.',
      sound: 'default',
      channelId: 'heart-reminders',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: INTERVAL_SECONDS,
      repeats: true,
    },
  });

  await AsyncStorage.setItem(REMINDER_KEY, 'true');
}

// Enable reminders
export async function enableHeartReminders() {
  const granted = await requestNotificationPermission();

  if (!granted) {
    return false;
  }

  await scheduleHeartReminders();
  return true;
}

// Disable reminders
export async function disableHeartReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();
  await AsyncStorage.setItem(REMINDER_KEY, 'false');
}

// Check whether reminders were enabled
export async function areHeartRemindersEnabled() {
  return (await AsyncStorage.getItem(REMINDER_KEY)) === 'true';
}
