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

export async function scheduleDailyCheckIn(): Promise<string | undefined> {
  if (Platform.OS === "web") {
    return undefined;
  }

  const hasPermission = await checkNotificationPermissions();
  if (!hasPermission) {
    return undefined;
  }

  await Notifications.cancelAllScheduledNotificationsAsync();

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Good Morning!",
      body: "Time to check your family dashboard and plan your day.",
      data: { type: "daily_checkin" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 5,
      minute: 0,
    },
  });

  return notificationId;
}

export async function notifyMilestoneCompleted(
  goalTitle: string,
  milestoneTitle: string
): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }

  const hasPermission = await checkNotificationPermissions();
  if (!hasPermission) {
    return;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Milestone Achieved!",
      body: `Great job! You completed "${milestoneTitle}" for ${goalTitle}`,
      data: { type: "milestone_completed" },
    },
    trigger: null,
  });
}

export function parseEventTime(timeString: string, eventDate: Date): Date | null {
  const match = timeString.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const period = match[3].toUpperCase();

  if (period === "PM" && hours !== 12) {
    hours += 12;
  } else if (period === "AM" && hours === 12) {
    hours = 0;
  }

  const triggerDate = new Date(eventDate);
  triggerDate.setHours(hours, minutes, 0, 0);
  triggerDate.setMinutes(triggerDate.getMinutes() - 5);

  return triggerDate;
}

export async function scheduleEventReminderFromTime(
  eventId: string,
  eventTitle: string,
  startTime: string,
  eventDate: Date
): Promise<string | undefined> {
  const triggerDate = parseEventTime(startTime, eventDate);
  if (!triggerDate || triggerDate <= new Date()) {
    return undefined;
  }

  return scheduleEventReminder(eventId, eventTitle, triggerDate);
}

export async function scheduleParentNotificationForKidEvent(
  eventId: string,
  eventTitle: string,
  kidName: string,
  startTime: string,
  eventDate: Date
): Promise<string | undefined> {
  if (Platform.OS === "web") {
    return undefined;
  }

  const hasPermission = await checkNotificationPermissions();
  if (!hasPermission) {
    return undefined;
  }

  const triggerDate = parseEventTime(startTime, eventDate);
  if (!triggerDate || triggerDate <= new Date()) {
    return undefined;
  }

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: `${kidName}'s Event Soon`,
      body: `Reminder: ${kidName} has "${eventTitle}" in 5 minutes`,
      data: { eventId, type: "kid_event" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: triggerDate,
    },
  });

  return notificationId;
}
