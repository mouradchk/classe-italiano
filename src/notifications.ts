/** Rappel quotidien « Compiti per oggi » (notification locale uniquement). */
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

let handlerSet = false;

function ensureHandler() {
  if (handlerSet) return;
  handlerSet = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

/** Programme (ou supprime) le rappel quotidien. Renvoie false si refusé. */
export async function syncDailyReminder(on: boolean, hour: number, minute: number): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    ensureHandler();
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!on) return true;

    const perm = await Notifications.requestPermissionsAsync();
    if (!perm.granted) return false;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('compiti', {
        name: 'Devoirs du jour',
        importance: AndroidImportance.DEFAULT,
      });
    }
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '📚 Compiti per oggi!',
        body: "Tes devoirs et tes fiches de révision t'attendent. Dieci minuti, dai!",
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId: 'compiti',
      },
    });
    return true;
  } catch {
    return false;
  }
}
