import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';

const DAILY_REMINDER_CHANNEL_ID = 'daily-reminder';
const DAILY_REMINDER_TITLE = 'Meditation Notification';
const DAILY_REMINDER_TYPE = 'daily-reminder';

async function clearDailyReminders(): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const reminders = scheduled.filter((notification) =>
    notification.content.data?.type === DAILY_REMINDER_TYPE ||
    notification.content.title === DAILY_REMINDER_TITLE
  );
  await Promise.all(
    reminders.map((notification) =>
      Notifications.cancelScheduledNotificationAsync(notification.identifier)
    )
  );
}

function parseTimeTo24Hour(hourStr: string, minuteStr: string, period: 'AM' | 'PM') {
  let hour = parseInt(hourStr, 10) || 8;
  const minute = parseInt(minuteStr, 10) || 0;

  if (period === 'PM' && hour < 12) {
    hour += 12;
  } else if (period === 'AM' && hour === 12) {
    hour = 0;
  }

  return { hour, minute };
}

export async function scheduleDailyReminder(
  hourStr: string,
  minuteStr: string,
  period: 'AM' | 'PM'
): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(DAILY_REMINDER_CHANNEL_ID, {
        name: 'Daily reminders',
        importance: AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return false;
    }

    const { hour, minute } = parseTimeTo24Hour(hourStr, minuteStr, period);

    await clearDailyReminders();
    await Notifications.scheduleNotificationAsync({
      content: {
        title: DAILY_REMINDER_TITLE,
        body: 'You’ve done great work today, take a moment to relax your brain with meditation!',
        data: { url: '/music-selection', type: DAILY_REMINDER_TYPE },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId: Platform.OS === 'android' ? DAILY_REMINDER_CHANNEL_ID : undefined,
      },
    });

    return true;
  } catch (error) {
    console.error('Failed to schedule daily meditation reminder:', error);
    return false;
  }
}

export async function cancelDailyReminder(): Promise<boolean> {
  if (Platform.OS === 'web') return true;

  try {
    await clearDailyReminders();
    return true;
  } catch (error) {
    console.error('Failed to cancel daily meditation reminder:', error);
    return false;
  }
}