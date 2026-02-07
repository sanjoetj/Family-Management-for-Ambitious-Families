import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const DAILY_CHECKIN_KEY = "notification_daily_checkin_id";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "Family Dashboard",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#7A6F9B",
      sound: "default",
    });
  }
}

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === "web") {
    return false;
  }

  await ensureAndroidChannel();

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true,
        allowProvisional: false,
      },
    });
    finalStatus = status;
  }

  console.log("[Notifications] Permission status:", finalStatus);

  if (finalStatus === "granted") {
    const scheduledNotifs = await Notifications.getAllScheduledNotificationsAsync();
    console.log("[Notifications] Currently scheduled notifications:", scheduledNotifs.length);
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
    console.log("[Notifications] No permission for goal reminder");
    return undefined;
  }

  try {
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: "Goal Reminder",
        body: `Don't forget about your goal: ${goalTitle}`,
        data: { goalId, type: "goal_reminder" },
        sound: "default",
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        channelId: Platform.OS === "android" ? "default" : undefined,
      },
    });
    console.log("[Notifications] Goal reminder scheduled:", notificationId);
    return notificationId;
  } catch (e) {
    console.error("[Notifications] Failed to schedule goal reminder:", e);
    return undefined;
  }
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
    console.log("[Notifications] No permission for event reminder");
    return undefined;
  }

  try {
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: "Event Reminder",
        body: `Upcoming: ${eventTitle}`,
        data: { eventId, type: "event_reminder" },
        sound: "default",
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        channelId: Platform.OS === "android" ? "default" : undefined,
      },
    });
    console.log("[Notifications] Event reminder scheduled for", triggerDate.toISOString(), "id:", notificationId);
    return notificationId;
  } catch (e) {
    console.error("[Notifications] Failed to schedule event reminder:", e);
    return undefined;
  }
}

export async function sendInstantNotification(
  title: string,
  body: string,
  data?: Record<string, unknown>
): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }

  const hasPermission = await checkNotificationPermissions();
  if (!hasPermission) {
    console.log("[Notifications] No permission for instant notification");
    return;
  }

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: data || {},
        sound: "default",
      },
      trigger: null,
    });
    console.log("[Notifications] Instant notification sent:", title);
  } catch (e) {
    console.error("[Notifications] Failed to send instant notification:", e);
  }
}

export async function cancelNotification(notificationId: string): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }
  
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (e) {
    console.error("[Notifications] Failed to cancel notification:", e);
  }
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
    console.log("[Notifications] No permission for daily check-in");
    return undefined;
  }

  try {
    const existingId = await AsyncStorage.getItem(DAILY_CHECKIN_KEY);
    if (existingId) {
      try {
        await Notifications.cancelScheduledNotificationAsync(existingId);
      } catch (e) {
      }
    }
  } catch (e) {
  }

  try {
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: "Good Morning!",
        body: "Time to check your family dashboard and plan your day.",
        data: { type: "daily_checkin" },
        sound: "default",
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: 8,
        minute: 0,
        channelId: Platform.OS === "android" ? "default" : undefined,
      },
    });

    await AsyncStorage.setItem(DAILY_CHECKIN_KEY, notificationId);
    console.log("[Notifications] Daily check-in scheduled at 8:00 AM, id:", notificationId);
    return notificationId;
  } catch (e) {
    console.error("[Notifications] Failed to schedule daily check-in:", e);
    return undefined;
  }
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

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Milestone Achieved!",
        body: `Great job! You completed "${milestoneTitle}" for ${goalTitle}`,
        data: { type: "milestone_completed" },
        sound: "default",
      },
      trigger: null,
    });
    console.log("[Notifications] Milestone notification sent");
  } catch (e) {
    console.error("[Notifications] Failed to send milestone notification:", e);
  }
}

export function parseEventTime(timeString: string, eventDate: Date): Date | null {
  const match = timeString.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) {
    console.log("[Notifications] Failed to parse time:", timeString);
    return null;
  }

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
  if (!triggerDate) {
    console.log("[Notifications] Could not parse event time:", startTime);
    return undefined;
  }
  if (triggerDate <= new Date()) {
    console.log("[Notifications] Event time is in the past, skipping:", triggerDate.toISOString());
    return undefined;
  }

  console.log("[Notifications] Scheduling event reminder for:", eventTitle, "at", triggerDate.toISOString());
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

  try {
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `${kidName}'s Event Soon`,
        body: `Reminder: ${kidName} has "${eventTitle}" in 5 minutes`,
        data: { eventId, type: "kid_event" },
        sound: "default",
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        channelId: Platform.OS === "android" ? "default" : undefined,
      },
    });
    console.log("[Notifications] Parent notification scheduled for kid event:", eventTitle);
    return notificationId;
  } catch (e) {
    console.error("[Notifications] Failed to schedule parent notification:", e);
    return undefined;
  }
}

interface ScheduleEventForNotification {
  id: string;
  title: string;
  startTime: string;
  day: number;
  recurrence?: string;
  memberId: string;
}

interface FamilyMemberForNotification {
  id: string;
  name: string;
  role: string;
}

function getNextDateForDayIndex(dayIndex: number): Date {
  const today = new Date();
  const currentDay = today.getDay();
  const currentDayIndex = currentDay === 0 ? 6 : currentDay - 1;
  let daysUntil = dayIndex - currentDayIndex;
  if (daysUntil < 0) daysUntil += 7;
  const targetDate = new Date(today);
  targetDate.setDate(today.getDate() + daysUntil);
  return targetDate;
}

function shouldEventShowOnDay(event: ScheduleEventForNotification, targetDay: number): boolean {
  const recurrence = event.recurrence || "none";
  const weekdayIndices = [0, 1, 2, 3, 4];
  switch (recurrence) {
    case "daily":
      return true;
    case "weekly":
      return event.day === targetDay;
    case "weekdays":
      return weekdayIndices.includes(targetDay);
    case "none":
    default:
      return event.day === targetDay;
  }
}

export async function rescheduleAllEventNotifications(
  events: ScheduleEventForNotification[],
  members: FamilyMemberForNotification[],
  currentMemberId: string
): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }

  const hasPermission = await checkNotificationPermissions();
  if (!hasPermission) {
    console.log("[Notifications] No permission, skipping reschedule");
    return;
  }

  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  let cancelCount = 0;
  for (const notif of scheduled) {
    const type = notif.content.data?.type;
    if (type === "event_reminder" || type === "kid_event") {
      try {
        await Notifications.cancelScheduledNotificationAsync(notif.identifier);
        cancelCount++;
      } catch (e) {
      }
    }
  }
  console.log("[Notifications] Cancelled", cancelCount, "old event notifications");

  const today = new Date();
  const todayIndex = today.getDay() === 0 ? 6 : today.getDay() - 1;
  let scheduledCount = 0;

  for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
    const targetDayIndex = (todayIndex + dayOffset) % 7;
    const dayEvents = events.filter((e) => shouldEventShowOnDay(e, targetDayIndex));

    for (const event of dayEvents) {
      const eventDate = getNextDateForDayIndex(targetDayIndex);
      const triggerDate = parseEventTime(event.startTime, eventDate);

      if (triggerDate && triggerDate > new Date()) {
        try {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: "Event Reminder",
              body: `Upcoming: ${event.title}`,
              data: { eventId: event.id, type: "event_reminder" },
              sound: "default",
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DATE,
              date: triggerDate,
              channelId: Platform.OS === "android" ? "default" : undefined,
            },
          });
          scheduledCount++;
        } catch (e) {
          console.error("[Notifications] Failed to reschedule event:", event.title, e);
        }

        const eventMember = members.find((m) => m.id === event.memberId);
        const isKidEvent = eventMember && (eventMember.role === "Son" || eventMember.role === "Daughter");
        if (isKidEvent) {
          try {
            await Notifications.scheduleNotificationAsync({
              content: {
                title: `${eventMember.name}'s Event Soon`,
                body: `Reminder: ${eventMember.name} has "${event.title}" in 5 minutes`,
                data: { eventId: event.id, type: "kid_event" },
                sound: "default",
              },
              trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: triggerDate,
                channelId: Platform.OS === "android" ? "default" : undefined,
              },
            });
            scheduledCount++;
          } catch (e) {
            console.error("[Notifications] Failed to reschedule parent notification:", e);
          }
        }
      }
    }
  }
  console.log("[Notifications] Rescheduled", scheduledCount, "event notifications for next 7 days");
}
