import React, { useState, useCallback, useRef } from "react";
import { StyleSheet, View, ScrollView, Pressable, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { ThemedText } from "@/components/ThemedText";
import { ScheduleEvent, ScheduleEventData } from "@/components/ScheduleEvent";
import { EmptyState } from "@/components/EmptyState";
import { AddEventModal } from "@/components/AddEventModal";
import { useTheme } from "@/hooks/useTheme";
import { useFamily } from "@/context/FamilyContext";
import { Spacing, BorderRadius } from "@/constants/theme";
import { apiRequest } from "@/lib/query-client";
import { scheduleEventReminderFromTime, scheduleParentNotificationForKidEvent, sendInstantNotification } from "@/lib/notifications";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const FULL_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const WEEKDAY_INDICES = [0, 1, 2, 3, 4]; // Mon-Fri

function getTodayDayIndex(): number {
  const day = new Date().getDay();
  return day === 0 ? 6 : day - 1;
}

function getNextDateForDayIndex(dayIndex: number): Date {
  const today = new Date();
  const currentDayIndex = getTodayDayIndex();
  let daysUntil = dayIndex - currentDayIndex;
  if (daysUntil < 0) daysUntil += 7;
  const targetDate = new Date(today);
  targetDate.setDate(today.getDate() + daysUntil);
  return targetDate;
}

function shouldEventShowOnDay(event: ScheduleEventData, targetDay: number): boolean {
  const recurrence = event.recurrence || "none";
  
  switch (recurrence) {
    case "daily":
      return true;
    case "weekly":
      return event.day === targetDay;
    case "weekdays":
      return WEEKDAY_INDICES.includes(targetDay);
    case "none":
    default:
      return event.day === targetDay;
  }
}

function getDateForDayIndex(dayIndex: number): string {
  const today = new Date();
  const currentDayIndex = getTodayDayIndex();
  const diff = dayIndex - currentDayIndex;
  const targetDate = new Date(today);
  targetDate.setDate(today.getDate() + diff);
  return targetDate.toLocaleDateString("en-US", { 
    weekday: "long", 
    month: "long", 
    day: "numeric" 
  });
}

export default function ScheduleScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { currentMember } = useFamily();
  const queryClient = useQueryClient();
  const [selectedDay, setSelectedDay] = useState(getTodayDayIndex);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ScheduleEventData | undefined>(undefined);
  const scrollViewRef = useRef<ScrollView>(null);

  const memberColor = currentMember?.color || "#7A6F9B";

  const { data: allEvents = [], refetch } = useQuery<ScheduleEventData[]>({
    queryKey: ["/api/schedule", currentMember?.id],
    enabled: !!currentMember,
  });

  const dayEvents = allEvents.filter((e) => shouldEventShowOnDay(e, selectedDay));

  const createEventMutation = useMutation({
    mutationFn: async (event: Omit<ScheduleEventData, "id" | "memberId">) => {
      return apiRequest("POST", "/api/schedule", { ...event, memberId: currentMember?.id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/schedule", currentMember?.id] });
    },
  });

  const updateEventMutation = useMutation({
    mutationFn: async ({ id, ...event }: { id: string } & Partial<ScheduleEventData>) => {
      return apiRequest("PUT", `/api/schedule/${id}`, event);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/schedule", currentMember?.id] });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: async (eventId: string) => {
      return apiRequest("DELETE", `/api/schedule/${eventId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/schedule", currentMember?.id] });
    },
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleDaySelect = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedDay(index);
  };

  const handleAddEvent = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setEditingEvent(undefined);
    setModalVisible(true);
  };

  const handleEditEvent = (event: ScheduleEventData) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingEvent(event);
    setModalVisible(true);
  };

  const handleSaveEvent = async (eventData: {
    id?: string;
    title: string;
    startTime: string;
    endTime: string;
    category: string;
    day: number;
    recurrence?: string;
  }) => {
    if (eventData.id) {
      updateEventMutation.mutate({
        id: eventData.id,
        title: eventData.title,
        startTime: eventData.startTime,
        endTime: eventData.endTime,
        category: eventData.category,
        day: eventData.day,
        recurrence: eventData.recurrence || "none",
      });
    } else {
      createEventMutation.mutate({
        title: eventData.title,
        startTime: eventData.startTime,
        endTime: eventData.endTime,
        category: eventData.category,
        day: eventData.day,
        recurrence: eventData.recurrence || "none",
      });
    }
    const eventDate = getNextDateForDayIndex(eventData.day);
    const eventId = eventData.id || `new-${Date.now()}`;

    await sendInstantNotification(
      eventData.id ? "Event Updated" : "Event Created",
      `"${eventData.title}" scheduled for ${eventData.startTime}. You'll get a reminder 5 min before.`
    );
    
    await scheduleEventReminderFromTime(
      eventId,
      eventData.title,
      eventData.startTime,
      eventDate
    );

    const isKid = currentMember?.role === "Son" || currentMember?.role === "Daughter";
    if (isKid && currentMember?.name) {
      await scheduleParentNotificationForKidEvent(
        `${eventId}-parent`,
        eventData.title,
        currentMember.name,
        eventData.startTime,
        eventDate
      );
    }
  };

  const handleDeleteEvent = (eventId: string) => {
    deleteEventMutation.mutate(eventId);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <View style={{ paddingTop: headerHeight + Spacing.lg }}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.daySelector}
        >
          {DAYS.map((day, index) => {
            const isSelected = index === selectedDay;
            const hasEvents = allEvents.some((e) => shouldEventShowOnDay(e, index));
            return (
              <Pressable
                key={day}
                onPress={() => handleDaySelect(index)}
                style={[
                  styles.dayButton,
                  {
                    backgroundColor: isSelected ? memberColor : theme.backgroundDefault,
                    borderColor: isSelected ? memberColor : theme.border,
                  },
                ]}
                testID={`day-button-${index}`}
              >
                <ThemedText
                  type="small"
                  style={{
                    color: isSelected ? "#FFFFFF" : theme.textSecondary,
                    fontWeight: "500",
                  }}
                >
                  {day}
                </ThemedText>
                {hasEvents ? (
                  <View
                    style={[
                      styles.eventIndicator,
                      {
                        backgroundColor: isSelected ? "#FFFFFF" : memberColor,
                      },
                    ]}
                  />
                ) : null}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        style={styles.eventsContainer}
        contentContainerStyle={[
          styles.eventsContent,
          { paddingBottom: tabBarHeight + Spacing["2xl"] },
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={memberColor}
            colors={[memberColor]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.dayHeader}>
          <ThemedText type="h3" style={{ color: theme.text, flex: 1 }}>
            {getDateForDayIndex(selectedDay)}
          </ThemedText>
          <Pressable
            onPress={handleAddEvent}
            style={[styles.addButton, { backgroundColor: memberColor }]}
            testID="add-event-button"
          >
            <Feather name="plus" size={18} color="#FFFFFF" />
            <ThemedText type="small" style={{ color: "#FFFFFF", fontWeight: "600" }}>
              Add Event
            </ThemedText>
          </Pressable>
        </View>

        {dayEvents.length > 0 ? (
          <View style={styles.eventsList}>
            {dayEvents.map((event, index) => (
              <Animated.View
                key={event.id}
                entering={FadeInDown.delay(100 + index * 50).springify()}
              >
                <ScheduleEvent event={event} memberColor={memberColor} onPress={handleEditEvent} />
              </Animated.View>
            ))}
          </View>
        ) : (
          <EmptyState
            image={require("../../assets/images/empty-schedule.png")}
            title="No activities"
            message={`Nothing scheduled for ${FULL_DAYS[selectedDay]}`}
          />
        )}
      </ScrollView>

      <AddEventModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleSaveEvent}
        onDelete={handleDeleteEvent}
        initialData={editingEvent}
        selectedDay={selectedDay}
        memberColor={memberColor}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  daySelector: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
  dayButton: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    alignItems: "center",
    minWidth: 52,
  },
  eventIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: Spacing.xs,
  },
  eventsContainer: {
    flex: 1,
  },
  eventsContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
  dayHeader: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
  },
  eventsList: {
    gap: Spacing.md,
  },
});
