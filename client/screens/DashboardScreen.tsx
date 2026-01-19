import React, { useState, useCallback } from "react";
import { StyleSheet, View, FlatList, RefreshControl, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useQuery } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { GoalCard, Goal } from "@/components/GoalCard";
import { SectionHeader } from "@/components/SectionHeader";
import { EmptyState } from "@/components/EmptyState";
import { ProgressRing } from "@/components/ProgressRing";
import { useTheme } from "@/hooks/useTheme";
import { useFamily } from "@/context/FamilyContext";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { ScheduleEventData } from "@/components/ScheduleEvent";

function formatCurrentDate(): string {
  const now = new Date();
  return now.toLocaleDateString("en-US", { 
    weekday: "long", 
    month: "long", 
    day: "numeric",
    year: "numeric"
  });
}

function getTodayDayIndex(): number {
  const day = new Date().getDay();
  return day === 0 ? 6 : day - 1;
}

const WEEKDAY_INDICES = [0, 1, 2, 3, 4]; // Mon-Fri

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

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { currentMember } = useFamily();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [refreshing, setRefreshing] = useState(false);
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());

  const memberColor = currentMember?.color || "#7A6F9B";

  const { data: goals = [], refetch: refetchGoals } = useQuery<Goal[]>({
    queryKey: ["/api/goals", currentMember?.id],
    enabled: !!currentMember,
  });

  const { data: allEvents = [], refetch: refetchSchedule } = useQuery<ScheduleEventData[]>({
    queryKey: ["/api/schedule", currentMember?.id],
    enabled: !!currentMember,
  });

  const todayIndex = getTodayDayIndex();
  const todayEvents = allEvents.filter((e) => shouldEventShowOnDay(e, todayIndex));

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchGoals(), refetchSchedule()]);
    setRefreshing(false);
  }, [refetchGoals, refetchSchedule]);

  const handleToggleTask = (taskId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCompletedTasks((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }
      return next;
    });
  };

  const handleGoalPress = (goal: Goal) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("GoalDetail", { goalId: goal.id });
  };

  const completedCount = completedTasks.size;
  const totalTasks = todayEvents.length;
  const progressPercent = totalTasks > 0 ? (completedCount / totalTasks) * 100 : 0;

  const renderHeader = () => (
    <View style={styles.headerSection}>
      <View style={styles.dateRow}>
        <Feather name="calendar" size={18} color={memberColor} />
        <ThemedText type="body" style={{ color: memberColor, fontWeight: "600" }}>
          {formatCurrentDate()}
        </ThemedText>
      </View>
      
      <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.progressCard}>
        <View style={[styles.progressCardInner, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
          <View style={styles.progressInfo}>
            <ThemedText type="h3" style={{ color: theme.text }}>
              Today's Progress
            </ThemedText>
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              {completedCount} of {totalTasks} activities completed
            </ThemedText>
            <View style={[styles.encouragement, { backgroundColor: memberColor + "15" }]}>
              <ThemedText type="small" style={{ color: memberColor, fontWeight: "500" }}>
                {progressPercent >= 100
                  ? "Amazing work today!"
                  : progressPercent >= 50
                    ? "Keep it up!"
                    : totalTasks === 0
                      ? "No activities today"
                      : "Let's get started!"}
              </ThemedText>
            </View>
          </View>
          <ProgressRing progress={progressPercent} color={memberColor} size={90} strokeWidth={10} />
        </View>
      </Animated.View>
    </View>
  );

  const renderTasks = () => (
    <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.section}>
      <SectionHeader title="Today's Schedule" />
      {todayEvents.length > 0 ? (
        <View style={styles.taskList}>
          {todayEvents.slice(0, 5).map((event, index) => {
            const isCompleted = completedTasks.has(event.id);
            return (
              <Animated.View key={event.id} entering={FadeInDown.delay(250 + index * 50).springify()}>
                <View
                  style={[
                    styles.taskCard,
                    { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
                  ]}
                >
                  <View style={styles.taskHeader}>
                    <View style={[styles.taskIcon, { backgroundColor: memberColor + "15" }]}>
                      <Feather
                        name={
                          event.category === "health"
                            ? "heart"
                            : event.category === "work"
                              ? "briefcase"
                              : event.category === "school"
                                ? "book"
                                : event.category === "financial"
                                  ? "dollar-sign"
                                  : "clock"
                        }
                        size={16}
                        color={memberColor}
                      />
                    </View>
                    <View style={styles.taskContent}>
                      <ThemedText
                        type="body"
                        style={{
                          color: theme.text,
                          textDecorationLine: isCompleted ? "line-through" : "none",
                          opacity: isCompleted ? 0.6 : 1,
                        }}
                      >
                        {event.title}
                      </ThemedText>
                      <ThemedText type="small" style={{ color: theme.textSecondary }}>
                        {event.startTime} - {event.endTime}
                      </ThemedText>
                    </View>
                    <Pressable
                      onPress={() => handleToggleTask(event.id)}
                      style={[
                        styles.checkbox,
                        {
                          borderColor: isCompleted ? memberColor : theme.border,
                          backgroundColor: isCompleted ? memberColor : "transparent",
                        },
                      ]}
                      testID={`task-checkbox-${event.id}`}
                    >
                      {isCompleted ? <Feather name="check" size={14} color="#FFFFFF" /> : null}
                    </Pressable>
                  </View>
                </View>
              </Animated.View>
            );
          })}
        </View>
      ) : (
        <EmptyState
          image={require("../../assets/images/empty-tasks.png")}
          title="Free day!"
          message="No activities scheduled for today."
        />
      )}
    </Animated.View>
  );

  const renderWeeklyProgress = () => {
    const WEEK_DAYS = ["M", "T", "W", "T", "F", "S", "S"];
    const todayIdx = getTodayDayIndex();
    
    const totalGoalProgress = goals.length > 0
      ? goals.reduce((sum, g) => sum + (g.target > 0 ? (g.progress / g.target) * 100 : 0), 0) / goals.length
      : 0;
    
    const weekEventCounts = WEEK_DAYS.map((_, idx) => 
      allEvents.filter((e) => e.day === idx).length
    );
    const maxEvents = Math.max(...weekEventCounts, 1);
    
    return (
      <Animated.View entering={FadeInDown.delay(250).springify()} style={styles.section}>
        <SectionHeader title="Weekly Overview" />
        <View style={[styles.weeklyCard, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
          <View style={styles.weeklyHeader}>
            <View>
              <ThemedText type="h4" style={{ color: theme.text }}>
                {Math.round(totalGoalProgress)}%
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Overall goal progress
              </ThemedText>
            </View>
            <View style={[styles.weeklyBadge, { backgroundColor: memberColor + "15" }]}>
              <Feather name="trending-up" size={14} color={memberColor} />
              <ThemedText type="small" style={{ color: memberColor, fontWeight: "500" }}>
                {goals.length} active goals
              </ThemedText>
            </View>
          </View>
          
          <View style={styles.weekChart}>
            {WEEK_DAYS.map((day, idx) => {
              const isToday = idx === todayIdx;
              const eventsForDay = weekEventCounts[idx];
              const barHeight = (eventsForDay / maxEvents) * 40 + 8;
              
              return (
                <View key={idx} style={styles.weekDayColumn}>
                  <View 
                    style={[
                      styles.weekBar,
                      { 
                        height: barHeight,
                        backgroundColor: isToday ? memberColor : memberColor + "40",
                      }
                    ]}
                  />
                  <ThemedText 
                    type="small" 
                    style={{ 
                      color: isToday ? memberColor : theme.textSecondary, 
                      fontWeight: isToday ? "700" : "400" 
                    }}
                  >
                    {day}
                  </ThemedText>
                </View>
              );
            })}
          </View>
          
          <View style={styles.weeklyFooter}>
            <View style={styles.weeklyStatItem}>
              <ThemedText type="h4" style={{ color: memberColor }}>
                {allEvents.length}
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Total events
              </ThemedText>
            </View>
            <View style={[styles.weeklyDivider, { backgroundColor: theme.border }]} />
            <View style={styles.weeklyStatItem}>
              <ThemedText type="h4" style={{ color: memberColor }}>
                {todayEvents.length}
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Today
              </ThemedText>
            </View>
            <View style={[styles.weeklyDivider, { backgroundColor: theme.border }]} />
            <View style={styles.weeklyStatItem}>
              <ThemedText type="h4" style={{ color: memberColor }}>
                {completedCount}
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Done
              </ThemedText>
            </View>
          </View>
        </View>
      </Animated.View>
    );
  };

  const renderGoals = () => (
    <Animated.View entering={FadeInDown.delay(350).springify()} style={styles.section}>
      <SectionHeader title="Goal Progress" />
      {goals.length > 0 ? (
        <View style={styles.goalList}>
          {goals.slice(0, 2).map((goal, index) => (
            <Animated.View key={goal.id} entering={FadeInDown.delay(400 + index * 50).springify()}>
              <GoalCard goal={goal} memberColor={memberColor} onPress={handleGoalPress} />
            </Animated.View>
          ))}
        </View>
      ) : null}
    </Animated.View>
  );

  const sections = [
    { key: "header", render: renderHeader },
    { key: "tasks", render: renderTasks },
    { key: "weekly", render: renderWeeklyProgress },
    { key: "goals", render: renderGoals },
  ];

  return (
    <FlatList
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing["2xl"],
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      data={sections}
      renderItem={({ item }) => item.render()}
      keyExtractor={(item) => item.key}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={memberColor}
          colors={[memberColor]}
        />
      }
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerSection: {
    marginBottom: Spacing.xl,
    gap: Spacing.md,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  progressCard: {
    marginBottom: Spacing.sm,
  },
  progressCardInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    ...Shadows.md,
  },
  progressInfo: {
    flex: 1,
    gap: Spacing.xs,
    marginRight: Spacing.lg,
  },
  encouragement: {
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.sm,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  taskList: {
    gap: Spacing.sm,
  },
  taskCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  taskHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  taskIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  taskContent: {
    flex: 1,
    gap: 2,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  goalList: {
    gap: Spacing.md,
  },
  weeklyCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    gap: Spacing.lg,
    ...Shadows.md,
  },
  weeklyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  weeklyBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  weekChart: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingVertical: Spacing.md,
  },
  weekDayColumn: {
    alignItems: "center",
    gap: Spacing.xs,
    flex: 1,
  },
  weekBar: {
    width: 8,
    borderRadius: 4,
    minHeight: 8,
  },
  weeklyFooter: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: "transparent",
  },
  weeklyStatItem: {
    alignItems: "center",
    gap: 2,
  },
  weeklyDivider: {
    width: 1,
    height: 32,
  },
});
