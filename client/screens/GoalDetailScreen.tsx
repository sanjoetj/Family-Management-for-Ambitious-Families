import React, { useState } from "react";
import { StyleSheet, View, ScrollView, Pressable, ActivityIndicator, TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { RouteProp, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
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
import { notifyMilestoneCompleted } from "@/lib/notifications";

interface Props {
  route: RouteProp<RootStackParamList, "GoalDetail">;
}

interface Milestone {
  id: string;
  title: string;
  completed: boolean;
  completedDate?: string;
}

function formatDate(dateString?: string): string {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function GoalDetailScreen({ route }: Props) {
  const { goalId } = route.params;
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const { currentMember } = useFamily();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const queryClient = useQueryClient();
  const [newMilestoneTitle, setNewMilestoneTitle] = useState("");
  const [showAddMilestone, setShowAddMilestone] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState<Milestone | null>(null);
  const [editMilestoneTitle, setEditMilestoneTitle] = useState("");

  const memberColor = currentMember?.color || "#7A6F9B";

  const { data: goal, isLoading } = useQuery<Goal>({
    queryKey: ["/api/goals/detail", goalId],
  });

  const toggleMilestoneMutation = useMutation({
    mutationFn: async ({ milestoneId, completed }: { milestoneId: string; completed: boolean }) => {
      return apiRequest("PATCH", `/api/goals/${goalId}/milestones/${milestoneId}`, { completed });
    },
    onSuccess: async () => {
      await queryClient.refetchQueries({ queryKey: ["/api/goals/detail", goalId] });
      await queryClient.refetchQueries({ queryKey: ["/api/goals", currentMember?.id] });
    },
  });

  const addMilestoneMutation = useMutation({
    mutationFn: async (title: string) => {
      return apiRequest("POST", `/api/goals/${goalId}/milestones`, { title });
    },
    onSuccess: async () => {
      await queryClient.refetchQueries({ queryKey: ["/api/goals/detail", goalId] });
      await queryClient.refetchQueries({ queryKey: ["/api/goals", currentMember?.id] });
      setNewMilestoneTitle("");
      setShowAddMilestone(false);
    },
  });

  const deleteGoalMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("DELETE", `/api/goals/${goalId}`);
    },
    onSuccess: async () => {
      await queryClient.refetchQueries({ queryKey: ["/api/goals", currentMember?.id] });
      navigation.goBack();
    },
  });

  const deleteMilestoneMutation = useMutation({
    mutationFn: async (milestoneId: string) => {
      return apiRequest("DELETE", `/api/goals/${goalId}/milestones/${milestoneId}`);
    },
    onSuccess: async () => {
      await queryClient.refetchQueries({ queryKey: ["/api/goals/detail", goalId] });
      await queryClient.refetchQueries({ queryKey: ["/api/goals", currentMember?.id] });
    },
  });

  const updateMilestoneMutation = useMutation({
    mutationFn: async ({ milestoneId, title }: { milestoneId: string; title: string }) => {
      return apiRequest("PATCH", `/api/goals/${goalId}/milestones/${milestoneId}`, { title });
    },
    onSuccess: async () => {
      await queryClient.refetchQueries({ queryKey: ["/api/goals/detail", goalId] });
      setEditingMilestone(null);
      setEditMilestoneTitle("");
    },
  });

  const handleToggleMilestone = (milestoneId: string, currentlyCompleted: boolean, milestoneTitle: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const isNowCompleted = !currentlyCompleted;
    toggleMilestoneMutation.mutate({ milestoneId, completed: isNowCompleted });
    if (isNowCompleted && goal) {
      notifyMilestoneCompleted(goal.title, milestoneTitle);
    }
  };

  const handleAddMilestone = () => {
    if (!newMilestoneTitle.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    addMilestoneMutation.mutate(newMilestoneTitle.trim());
  };

  const handleDeleteGoal = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    deleteGoalMutation.mutate();
  };

  const handleEditMilestone = (milestone: Milestone) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingMilestone(milestone);
    setEditMilestoneTitle(milestone.title);
  };

  const handleSaveEditMilestone = () => {
    if (!editMilestoneTitle.trim() || !editingMilestone) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    updateMilestoneMutation.mutate({ milestoneId: editingMilestone.id, title: editMilestoneTitle.trim() });
  };

  const handleDeleteMilestone = (milestoneId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    deleteMilestoneMutation.mutate(milestoneId);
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
        
        {(goal.createdAt || goal.targetDate) ? (
          <View style={styles.dateRow}>
            {goal.createdAt ? (
              <View style={[styles.dateBadge, { backgroundColor: theme.backgroundDefault }]}>
                <Feather name="calendar" size={14} color={theme.textSecondary} />
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Started {formatDate(goal.createdAt)}
                </ThemedText>
              </View>
            ) : null}
            {goal.targetDate ? (
              <View style={[styles.dateBadge, { backgroundColor: memberColor + "15" }]}>
                <Feather name="flag" size={14} color={memberColor} />
                <ThemedText type="small" style={{ color: memberColor }}>
                  Target {formatDate(goal.targetDate)}
                </ThemedText>
              </View>
            ) : null}
          </View>
        ) : null}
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
          <View style={styles.milestonesHeaderLeft}>
            <ThemedText type="h4" style={{ color: theme.text }}>
              Milestones
            </ThemedText>
            <View style={[styles.unitBadge, { backgroundColor: memberColor + "20" }]}>
              <ThemedText type="small" style={{ color: memberColor, fontWeight: "600" }}>
                {goal.unit}
              </ThemedText>
            </View>
          </View>
          <View style={styles.milestonesHeaderRight}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {completedMilestones} of {milestones.length} completed
            </ThemedText>
            <Pressable
              onPress={() => setShowAddMilestone(!showAddMilestone)}
              style={[styles.addMilestoneButton, { backgroundColor: memberColor }]}
            >
              <Feather name={showAddMilestone ? "x" : "plus"} size={16} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>

        {showAddMilestone ? (
          <Animated.View 
            entering={FadeInDown.springify()}
            style={[styles.addMilestoneRow, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}
          >
            <TextInput
              value={newMilestoneTitle}
              onChangeText={setNewMilestoneTitle}
              placeholder="Enter milestone title..."
              placeholderTextColor={theme.textSecondary}
              style={[styles.milestoneInput, { color: theme.text }]}
              testID="new-milestone-input"
              autoFocus
            />
            <Pressable
              onPress={handleAddMilestone}
              disabled={!newMilestoneTitle.trim()}
              style={({ pressed }) => [
                styles.addButton,
                {
                  backgroundColor: newMilestoneTitle.trim() ? memberColor : theme.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Feather name="check" size={18} color="#FFFFFF" />
            </Pressable>
          </Animated.View>
        ) : null}

        <View style={styles.milestonesList}>
          {milestones.map((milestone, index) => (
            <Animated.View
              key={milestone.id}
              entering={FadeInDown.delay(350 + index * 50).springify()}
            >
              {editingMilestone?.id === milestone.id ? (
                <View style={[styles.addMilestoneRow, { backgroundColor: theme.backgroundDefault, borderColor: memberColor }]}>
                  <TextInput
                    value={editMilestoneTitle}
                    onChangeText={setEditMilestoneTitle}
                    placeholder="Edit milestone..."
                    placeholderTextColor={theme.textSecondary}
                    style={[styles.milestoneInput, { color: theme.text }]}
                    autoFocus
                  />
                  <Pressable
                    onPress={() => {
                      setEditingMilestone(null);
                      setEditMilestoneTitle("");
                    }}
                    style={[styles.iconButton, { backgroundColor: theme.border }]}
                  >
                    <Feather name="x" size={16} color={theme.textSecondary} />
                  </Pressable>
                  <Pressable
                    onPress={handleSaveEditMilestone}
                    disabled={!editMilestoneTitle.trim()}
                    style={[styles.iconButton, { backgroundColor: editMilestoneTitle.trim() ? memberColor : theme.border }]}
                  >
                    <Feather name="check" size={16} color="#FFFFFF" />
                  </Pressable>
                </View>
              ) : (
                <View
                  style={[
                    styles.milestoneItem,
                    { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
                  ]}
                >
                  <Pressable
                    onPress={() => handleToggleMilestone(milestone.id, milestone.completed, milestone.title)}
                    style={[
                      styles.milestoneCheckbox,
                      {
                        borderColor: milestone.completed ? memberColor : theme.border,
                        backgroundColor: milestone.completed ? memberColor : "transparent",
                      },
                    ]}
                    testID={`milestone-checkbox-${milestone.id}`}
                  >
                    {milestone.completed ? (
                      <Feather name="check" size={14} color="#FFFFFF" />
                    ) : null}
                  </Pressable>
                  <View style={styles.milestoneContent}>
                    <ThemedText
                      type="body"
                      style={{
                        color: theme.text,
                        textDecorationLine: milestone.completed ? "line-through" : "none",
                        opacity: milestone.completed ? 0.7 : 1,
                      }}
                    >
                      {milestone.title}
                    </ThemedText>
                    {milestone.completed && milestone.completedDate ? (
                      <ThemedText type="small" style={{ color: theme.textSecondary }}>
                        Completed {formatDate(milestone.completedDate)}
                      </ThemedText>
                    ) : null}
                  </View>
                  <View style={styles.milestoneActions}>
                    <Pressable
                      onPress={() => handleEditMilestone(milestone)}
                      style={styles.milestoneActionButton}
                      testID={`edit-milestone-${milestone.id}`}
                    >
                      <Feather name="edit-2" size={14} color={theme.textSecondary} />
                    </Pressable>
                    <Pressable
                      onPress={() => handleDeleteMilestone(milestone.id)}
                      style={styles.milestoneActionButton}
                      testID={`delete-milestone-${milestone.id}`}
                    >
                      <Feather name="trash-2" size={14} color={theme.error} />
                    </Pressable>
                  </View>
                </View>
              )}
            </Animated.View>
          ))}
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(400).springify()} style={styles.deleteSection}>
        <Pressable
          onPress={handleDeleteGoal}
          style={[styles.deleteButton, { borderColor: theme.error }]}
          testID="delete-goal-button"
        >
          <Feather name="trash-2" size={18} color={theme.error} />
          <ThemedText type="body" style={{ color: theme.error, fontWeight: "500" }}>
            Delete Goal
          </ThemedText>
        </Pressable>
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
  dateRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: Spacing.sm,
  },
  dateBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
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
  milestonesHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  unitBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  milestonesHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  addMilestoneButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  addMilestoneRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  milestoneInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: Spacing.sm,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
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
  milestoneContent: {
    flex: 1,
    gap: 2,
  },
  milestoneActions: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  milestoneActionButton: {
    padding: Spacing.xs,
  },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteSection: {
    marginTop: Spacing.xl,
  },
  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
});
