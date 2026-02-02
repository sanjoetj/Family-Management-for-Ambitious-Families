import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === "web") {
    return false;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === "granted";
}

export async function checkNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === "web") {
    return false;
  }

  const { status } = await Notifications.getPermissionsAsync();
  return status === "granted";
}

export async function scheduleGoalReminder(
  goalId: string,
  goalTitle: string,
  triggerDate: Date
): Promise<string | undefined> {
  if (Platform.OS === "web") {
    return undefined;
  }

  const hasPermission = await checkNotificationPermissions();
  if (!hasPermission) {
    return undefined;
  }

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Goal Reminder",
      body: `Don't forget about your goal: ${goalTitle}`,
      data: { goalId },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: triggerDate,
    },
  });

  return notificationId;
}

export async function scheduleEventReminder(
  eventId: string,
  eventTitle: string,
  triggerDate: Date
): Promise<string | undefined> {
  if (Platform.OS === "web") {
    return undefined;
  }

  const hasPermission = await checkNotificationPermissions();
  if (!hasPermission) {
    return undefined;
  }

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Event Reminder",
      body: `Upcoming: ${eventTitle}`,
      data: { eventId },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: triggerDate,
    },
  });

  return notificationId;
}

export async function cancelNotification(notificationId: string): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }
  
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

export async function cancelAllNotifications(): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }
  
  await Notifications.cancelAllScheduledNotificationsAsync();
}
