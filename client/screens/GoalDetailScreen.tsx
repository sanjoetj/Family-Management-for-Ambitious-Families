import React from "react";
import { StyleSheet, View, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { RouteProp } from "@react-navigation/native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { ThemedText } from "@/components/ThemedText";
import { ProgressRing } from "@/components/ProgressRing";
import { useTheme } from "@/hooks/useTheme";
import { useFamily } from "@/context/FamilyContext";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { Goal } from "@/components/GoalCard";
import { apiRequest } from "@/lib/query-client";

interface Props {
  route: RouteProp<RootStackParamList, "GoalDetail">;
}

export default function GoalDetailScreen({ route }: Props) {
  const { goalId } = route.params;
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const { currentMember } = useFamily();
  const queryClient = useQueryClient();

  const memberColor = currentMember?.color || "#7A6F9B";

  const { data: goal, isLoading } = useQuery<Goal>({
    queryKey: ["/api/goals/detail", goalId],
  });

  const toggleMilestoneMutation = useMutation({
    mutationFn: async ({ milestoneId, completed }: { milestoneId: string; completed: boolean }) => {
      return apiRequest("PATCH", `/api/goals/${goalId}/milestones/${milestoneId}`, { completed });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals/detail", goalId] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals", currentMember?.id] });
    },
  });

  const handleToggleMilestone = (milestoneId: string, currentlyCompleted: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    toggleMilestoneMutation.mutate({ milestoneId, completed: !currentlyCompleted });
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: theme.backgroundRoot }]}>
        <ActivityIndicator size="large" color={memberColor} />
      </View>
    );
  }

  if (!goal) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot, paddingTop: headerHeight + Spacing.xl }]}>
        <ThemedText type="body" style={{ color: theme.textSecondary, textAlign: "center" }}>
          Goal not found
        </ThemedText>
      </View>
    );
  }

  const progressPercent = Math.min((goal.progress / goal.target) * 100, 100);
  const milestones = goal.milestones || [];
  const completedMilestones = milestones.filter((m) => m.completed).length;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: insets.bottom + Spacing["2xl"],
        paddingHorizontal: Spacing.lg,
      }}
      showsVerticalScrollIndicator={false}
    >
      <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.header}>
        <View style={[styles.categoryBadge, { backgroundColor: memberColor + "15" }]}>
          <Feather
            name={goal.category === "financial" ? "trending-up" : "activity"}
            size={24}
            color={memberColor}
          />
        </View>
        <ThemedText type="h2" style={[styles.title, { color: theme.text }]}>
          {goal.title}
        </ThemedText>
        <ThemedText type="body" style={{ color: theme.textSecondary, textAlign: "center" }}>
          {goal.description}
        </ThemedText>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(200).springify()}
        style={[styles.progressCard, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}
      >
        <ProgressRing progress={progressPercent} size={120} strokeWidth={12} color={memberColor} />
        <View style={styles.progressDetails}>
          <ThemedText type="h3" style={{ color: memberColor }}>
            {goal.progress} / {goal.target} {goal.unit}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {progressPercent >= 100 ? "Goal completed!" : `${(100 - progressPercent).toFixed(0)}% remaining`}
          </ThemedText>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.milestonesSection}>
        <View style={styles.milestonesHeader}>
          <ThemedText type="h4" style={{ color: theme.text }}>
            Milestones
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {completedMilestones} of {milestones.length} completed
          </ThemedText>
        </View>
        <View style={styles.milestonesList}>
          {milestones.map((milestone, index) => (
            <Animated.View
              key={milestone.id}
              entering={FadeInDown.delay(350 + index * 50).springify()}
            >
              <Pressable
                onPress={() => handleToggleMilestone(milestone.id, milestone.completed)}
                style={({ pressed }) => [
                  styles.milestoneItem,
                  {
                    backgroundColor: theme.backgroundDefault,
                    borderColor: theme.border,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
                testID={`milestone-${milestone.id}`}
              >
                <View
                  style={[
                    styles.milestoneCheckbox,
                    {
                      borderColor: milestone.completed ? memberColor : theme.border,
                      backgroundColor: milestone.completed ? memberColor : "transparent",
                    },
                  ]}
                >
                  {milestone.completed ? (
                    <Feather name="check" size={14} color="#FFFFFF" />
                  ) : null}
                </View>
                <ThemedText
                  type="body"
                  style={{
                    color: theme.text,
                    flex: 1,
                    textDecorationLine: milestone.completed ? "line-through" : "none",
                    opacity: milestone.completed ? 0.7 : 1,
                  }}
                >
                  {milestone.title}
                </ThemedText>
              </Pressable>
            </Animated.View>
          ))}
        </View>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
    gap: Spacing.md,
  },
  categoryBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    textAlign: "center",
  },
  progressCard: {
    alignItems: "center",
    padding: Spacing["2xl"],
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    marginBottom: Spacing["2xl"],
    gap: Spacing.xl,
    ...Shadows.md,
  },
  progressDetails: {
    alignItems: "center",
    gap: Spacing.xs,
  },
  milestonesSection: {
    gap: Spacing.md,
  },
  milestonesHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  milestonesList: {
    gap: Spacing.sm,
  },
  milestoneItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: Spacing.md,
  },
  milestoneCheckbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
});
