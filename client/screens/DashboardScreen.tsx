import React, { useState, useCallback } from "react";
import { StyleSheet, View, FlatList, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { TaskCard, Task } from "@/components/TaskCard";
import { GoalCard, Goal } from "@/components/GoalCard";
import { SectionHeader } from "@/components/SectionHeader";
import { EmptyState } from "@/components/EmptyState";
import { ProgressRing } from "@/components/ProgressRing";
import { useTheme } from "@/hooks/useTheme";
import { useFamily } from "@/context/FamilyContext";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

const getInitialTasks = (memberId: string): Task[] => {
  const tasksByMember: Record<string, Task[]> = {
    mom: [
      { id: "1", title: "Morning yoga session", time: "6:30 AM", category: "health", completed: false, memberId: "mom" },
      { id: "2", title: "Review family budget", time: "10:00 AM", category: "financial", completed: false, memberId: "mom" },
      { id: "3", title: "Prepare healthy lunch", time: "12:00 PM", category: "health", completed: false, memberId: "mom" },
    ],
    dad: [
      { id: "4", title: "Check investment portfolio", time: "8:00 AM", category: "financial", completed: false, memberId: "dad" },
      { id: "5", title: "Evening run", time: "6:00 PM", category: "health", completed: false, memberId: "dad" },
      { id: "6", title: "Family game night prep", time: "7:30 PM", category: "family", completed: false, memberId: "dad" },
    ],
    son: [
      { id: "7", title: "Complete math homework", time: "4:00 PM", category: "personal", completed: false, memberId: "son" },
      { id: "8", title: "Basketball practice", time: "5:30 PM", category: "health", completed: false, memberId: "son" },
      { id: "9", title: "Save allowance", category: "financial", completed: false, memberId: "son" },
    ],
    daughter: [
      { id: "10", title: "Piano practice", time: "3:30 PM", category: "personal", completed: false, memberId: "daughter" },
      { id: "11", title: "Swimming class", time: "5:00 PM", category: "health", completed: false, memberId: "daughter" },
      { id: "12", title: "Read 20 pages", time: "8:00 PM", category: "personal", completed: false, memberId: "daughter" },
    ],
  };
  return tasksByMember[memberId] || [];
};

const getGoalSummary = (memberId: string): Goal[] => {
  const goalsByMember: Record<string, Goal[]> = {
    mom: [
      { id: "g1", title: "Emergency Fund", description: "6 months expenses", category: "financial", progress: 4500, target: 10000, unit: "$", memberId: "mom", milestones: [] },
      { id: "g2", title: "Weekly Exercise", description: "5 days per week", category: "health", progress: 3, target: 5, unit: "days", memberId: "mom", milestones: [] },
    ],
    dad: [
      { id: "g3", title: "Retirement Savings", description: "Annual contribution", category: "financial", progress: 8000, target: 20000, unit: "$", memberId: "dad", milestones: [] },
      { id: "g4", title: "Run 100 miles", description: "Monthly goal", category: "health", progress: 45, target: 100, unit: "mi", memberId: "dad", milestones: [] },
    ],
    son: [
      { id: "g5", title: "Save for Bike", description: "New mountain bike", category: "financial", progress: 120, target: 300, unit: "$", memberId: "son", milestones: [] },
      { id: "g6", title: "Basketball Skills", description: "Make varsity team", category: "health", progress: 60, target: 100, unit: "%", memberId: "son", milestones: [] },
    ],
    daughter: [
      { id: "g7", title: "Save for Art Kit", description: "Professional supplies", category: "financial", progress: 45, target: 80, unit: "$", memberId: "daughter", milestones: [] },
      { id: "g8", title: "Swimming Badge", description: "Complete all levels", category: "health", progress: 3, target: 5, unit: "levels", memberId: "daughter", milestones: [] },
    ],
  };
  return goalsByMember[memberId] || [];
};

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { currentMember } = useFamily();
  const [refreshing, setRefreshing] = useState(false);
  const [tasks, setTasks] = useState<Task[]>(() =>
    currentMember ? getInitialTasks(currentMember.id) : []
  );

  const memberColor = currentMember?.color || "#7A6F9B";
  const goals = currentMember ? getGoalSummary(currentMember.id) : [];

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      if (currentMember) {
        setTasks(getInitialTasks(currentMember.id));
      }
      setRefreshing(false);
    }, 1000);
  }, [currentMember]);

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  };

  const completedTasks = tasks.filter((t) => t.completed).length;
  const totalTasks = tasks.length;
  const progressPercent = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  const renderHeader = () => (
    <View style={styles.headerSection}>
      <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.progressCard}>
        <View style={[styles.progressCardInner, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
          <View style={styles.progressInfo}>
            <ThemedText type="h3" style={{ color: theme.text }}>
              Today's Progress
            </ThemedText>
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              {completedTasks} of {totalTasks} tasks completed
            </ThemedText>
            <View style={[styles.encouragement, { backgroundColor: memberColor + "15" }]}>
              <ThemedText type="small" style={{ color: memberColor, fontWeight: "500" }}>
                {progressPercent >= 100
                  ? "Amazing work today!"
                  : progressPercent >= 50
                    ? "Keep it up!"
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
      <SectionHeader title="Today's Focus" />
      {tasks.length > 0 ? (
        <View style={styles.taskList}>
          {tasks.slice(0, 3).map((task, index) => (
            <Animated.View key={task.id} entering={FadeInDown.delay(250 + index * 50).springify()}>
              <TaskCard task={task} memberColor={memberColor} onToggle={handleToggleTask} />
            </Animated.View>
          ))}
        </View>
      ) : (
        <EmptyState
          image={require("../../assets/images/empty-tasks.png")}
          title="All caught up!"
          message="No tasks scheduled today."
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
              <GoalCard goal={goal} memberColor={memberColor} onPress={() => {}} />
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
  goalList: {
    gap: Spacing.md,
  },
});
