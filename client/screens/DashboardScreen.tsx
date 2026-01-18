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
  const todayEvents = allEvents.filter((e) => e.day === todayIndex);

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

  const renderGoals = () => (
    <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.section}>
      <SectionHeader title="Goal Progress" />
      {goals.length > 0 ? (
        <View style={styles.goalList}>
          {goals.slice(0, 2).map((goal, index) => (
            <Animated.View key={goal.id} entering={FadeInDown.delay(350 + index * 50).springify()}>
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
});
