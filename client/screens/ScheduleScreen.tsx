import React, { useState, useCallback, useRef } from "react";
import { StyleSheet, View, ScrollView, Pressable, RefreshControl, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { ScheduleEvent, ScheduleEventData } from "@/components/ScheduleEvent";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { useFamily } from "@/context/FamilyContext";
import { Spacing, BorderRadius } from "@/constants/theme";

const { width } = Dimensions.get("window");

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const FULL_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const getScheduleEvents = (memberId: string): ScheduleEventData[] => {
  const eventsByMember: Record<string, ScheduleEventData[]> = {
    mom: [
      { id: "e1", title: "Morning Yoga", startTime: "6:30", endTime: "7:30", category: "health", memberId: "mom", day: 0 },
      { id: "e2", title: "Work", startTime: "9:00", endTime: "17:00", category: "work", memberId: "mom", day: 0 },
      { id: "e3", title: "Family Budget Review", startTime: "19:00", endTime: "20:00", category: "financial", memberId: "mom", day: 1 },
      { id: "e4", title: "Pilates Class", startTime: "7:00", endTime: "8:00", category: "health", memberId: "mom", day: 2 },
      { id: "e5", title: "Work", startTime: "9:00", endTime: "17:00", category: "work", memberId: "mom", day: 2 },
      { id: "e6", title: "Doctor Appointment", startTime: "14:00", endTime: "15:00", category: "health", memberId: "mom", day: 4 },
      { id: "e7", title: "Family Game Night", startTime: "19:00", endTime: "21:00", category: "family", memberId: "mom", day: 5 },
    ],
    dad: [
      { id: "e8", title: "Morning Run", startTime: "6:00", endTime: "7:00", category: "health", memberId: "dad", day: 0 },
      { id: "e9", title: "Work", startTime: "8:30", endTime: "17:30", category: "work", memberId: "dad", day: 0 },
      { id: "e10", title: "Investment Review", startTime: "19:30", endTime: "20:30", category: "financial", memberId: "dad", day: 1 },
      { id: "e11", title: "Work", startTime: "8:30", endTime: "17:30", category: "work", memberId: "dad", day: 2 },
      { id: "e12", title: "Gym Session", startTime: "18:00", endTime: "19:00", category: "health", memberId: "dad", day: 3 },
      { id: "e13", title: "Soccer with Alex", startTime: "10:00", endTime: "12:00", category: "family", memberId: "dad", day: 5 },
      { id: "e14", title: "Financial Planning", startTime: "15:00", endTime: "16:00", category: "financial", memberId: "dad", day: 6 },
    ],
    son: [
      { id: "e15", title: "School", startTime: "8:00", endTime: "15:00", category: "school", memberId: "son", day: 0 },
      { id: "e16", title: "Basketball Practice", startTime: "16:00", endTime: "17:30", category: "health", memberId: "son", day: 0 },
      { id: "e17", title: "School", startTime: "8:00", endTime: "15:00", category: "school", memberId: "son", day: 1 },
      { id: "e18", title: "Math Tutoring", startTime: "16:00", endTime: "17:00", category: "school", memberId: "son", day: 1 },
      { id: "e19", title: "School", startTime: "8:00", endTime: "15:00", category: "school", memberId: "son", day: 2 },
      { id: "e20", title: "Basketball Practice", startTime: "16:00", endTime: "17:30", category: "health", memberId: "son", day: 2 },
      { id: "e21", title: "Soccer with Dad", startTime: "10:00", endTime: "12:00", category: "family", memberId: "son", day: 5 },
      { id: "e22", title: "Gaming with Friends", startTime: "14:00", endTime: "16:00", category: "personal", memberId: "son", day: 6 },
    ],
    daughter: [
      { id: "e23", title: "School", startTime: "8:30", endTime: "15:30", category: "school", memberId: "daughter", day: 0 },
      { id: "e24", title: "Piano Lesson", startTime: "16:30", endTime: "17:30", category: "personal", memberId: "daughter", day: 0 },
      { id: "e25", title: "School", startTime: "8:30", endTime: "15:30", category: "school", memberId: "daughter", day: 1 },
      { id: "e26", title: "Swimming Class", startTime: "17:00", endTime: "18:00", category: "health", memberId: "daughter", day: 1 },
      { id: "e27", title: "School", startTime: "8:30", endTime: "15:30", category: "school", memberId: "daughter", day: 2 },
      { id: "e28", title: "Art Club", startTime: "16:00", endTime: "17:30", category: "personal", memberId: "daughter", day: 3 },
      { id: "e29", title: "Swimming Class", startTime: "10:00", endTime: "11:00", category: "health", memberId: "daughter", day: 5 },
      { id: "e30", title: "Reading Time", startTime: "15:00", endTime: "16:00", category: "personal", memberId: "daughter", day: 6 },
    ],
  };
  return eventsByMember[memberId] || [];
};

export default function ScheduleScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { currentMember } = useFamily();
  const [selectedDay, setSelectedDay] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  const memberColor = currentMember?.color || "#7A6F9B";
  const allEvents = currentMember ? getScheduleEvents(currentMember.id) : [];
  const dayEvents = allEvents.filter((e) => e.day === selectedDay);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const handleDaySelect = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedDay(index);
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
            const hasEvents = allEvents.some((e) => e.day === index);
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
        <Animated.View entering={FadeIn.duration(200)}>
          <ThemedText type="h3" style={[styles.dayTitle, { color: theme.text }]}>
            {FULL_DAYS[selectedDay]}
          </ThemedText>
        </Animated.View>

        {dayEvents.length > 0 ? (
          <View style={styles.eventsList}>
            {dayEvents.map((event, index) => (
              <Animated.View
                key={event.id}
                entering={FadeInDown.delay(100 + index * 50).springify()}
              >
                <ScheduleEvent event={event} memberColor={memberColor} />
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
  dayTitle: {
    marginBottom: Spacing.lg,
  },
  eventsList: {
    gap: Spacing.md,
  },
});
