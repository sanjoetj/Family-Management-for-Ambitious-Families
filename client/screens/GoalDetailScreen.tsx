import React, { useState } from "react";
import { StyleSheet, View, ScrollView, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { RouteProp } from "@react-navigation/native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { ProgressRing } from "@/components/ProgressRing";
import { useTheme } from "@/hooks/useTheme";
import { useFamily } from "@/context/FamilyContext";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { Goal } from "@/components/GoalCard";

interface Props {
  route: RouteProp<RootStackParamList, "GoalDetail">;
}

const getAllGoals = (): Goal[] => [
  {
    id: "g1",
    title: "Emergency Fund",
    description: "Build 6 months of expenses for financial security",
    category: "financial",
    progress: 4500,
    target: 10000,
    unit: "$",
    memberId: "mom",
    milestones: [
      { id: "m1", title: "Save first $1,000", completed: true },
      { id: "m2", title: "Reach $2,500", completed: true },
      { id: "m3", title: "Reach $5,000", completed: false },
      { id: "m4", title: "Complete goal", completed: false },
    ],
  },
  {
    id: "g2",
    title: "Weekly Exercise",
    description: "5 workout days per week for better health",
    category: "health",
    progress: 3,
    target: 5,
    unit: "days",
    memberId: "mom",
    milestones: [
      { id: "m5", title: "Complete 1 week streak", completed: true },
      { id: "m6", title: "Complete 4 week streak", completed: false },
    ],
  },
  {
    id: "g3",
    title: "College Fund",
    description: "Save for kids education and future opportunities",
    category: "financial",
    progress: 15000,
    target: 50000,
    unit: "$",
    memberId: "mom",
    milestones: [
      { id: "m7", title: "Open 529 account", completed: true },
      { id: "m8", title: "Reach $10,000", completed: true },
      { id: "m9", title: "Reach $25,000", completed: false },
    ],
  },
  {
    id: "g4",
    title: "Retirement Contribution",
    description: "Max out 401k this year for long-term security",
    category: "financial",
    progress: 8000,
    target: 22500,
    unit: "$",
    memberId: "dad",
    milestones: [
      { id: "m10", title: "Increase contribution to 15%", completed: true },
      { id: "m11", title: "Reach 50% of goal", completed: false },
      { id: "m12", title: "Max out contribution", completed: false },
    ],
  },
  {
    id: "g5",
    title: "Run 100 Miles Monthly",
    description: "Train for upcoming half marathon",
    category: "health",
    progress: 45,
    target: 100,
    unit: "miles",
    memberId: "dad",
    milestones: [
      { id: "m13", title: "Complete first 25 miles", completed: true },
      { id: "m14", title: "Reach 50 miles", completed: false },
      { id: "m15", title: "Complete 100 miles", completed: false },
    ],
  },
  {
    id: "g6",
    title: "Lower Cholesterol",
    description: "Improve heart health through diet and exercise",
    category: "health",
    progress: 180,
    target: 160,
    unit: "mg/dL",
    memberId: "dad",
    milestones: [
      { id: "m16", title: "Schedule doctor visit", completed: true },
      { id: "m17", title: "Start Mediterranean diet", completed: true },
    ],
  },
  {
    id: "g7",
    title: "Save for New Bike",
    description: "Mountain bike for outdoor adventures",
    category: "financial",
    progress: 120,
    target: 300,
    unit: "$",
    memberId: "son",
    milestones: [
      { id: "m18", title: "Save first $50", completed: true },
      { id: "m19", title: "Reach halfway", completed: false },
      { id: "m20", title: "Buy the bike!", completed: false },
    ],
  },
  {
    id: "g8",
    title: "Make Varsity Basketball",
    description: "Improve skills for next season tryouts",
    category: "health",
    progress: 60,
    target: 100,
    unit: "%",
    memberId: "son",
    milestones: [
      { id: "m21", title: "Practice free throws daily", completed: true },
      { id: "m22", title: "Improve dribbling", completed: true },
      { id: "m23", title: "Increase endurance", completed: false },
    ],
  },
  {
    id: "g9",
    title: "Save for Art Supplies",
    description: "Professional art kit for creative projects",
    category: "financial",
    progress: 45,
    target: 80,
    unit: "$",
    memberId: "daughter",
    milestones: [
      { id: "m24", title: "Start saving allowance", completed: true },
      { id: "m25", title: "Reach halfway", completed: true },
    ],
  },
  {
    id: "g10",
    title: "Complete All Swim Levels",
    description: "Earn advanced swimmer badge",
    category: "health",
    progress: 3,
    target: 5,
    unit: "levels",
    memberId: "daughter",
    milestones: [
      { id: "m26", title: "Complete level 1", completed: true },
      { id: "m27", title: "Complete level 2", completed: true },
      { id: "m28", title: "Complete level 3", completed: true },
      { id: "m29", title: "Complete level 4", completed: false },
      { id: "m30", title: "Complete level 5", completed: false },
    ],
  },
  {
    id: "g11",
    title: "Read 20 Books",
    description: "Summer reading challenge for fun and learning",
    category: "health",
    progress: 8,
    target: 20,
    unit: "books",
    memberId: "daughter",
    milestones: [
      { id: "m31", title: "Read first 5 books", completed: true },
      { id: "m32", title: "Reach halfway", completed: false },
    ],
  },
];

export default function GoalDetailScreen({ route }: Props) {
  const { goalId } = route.params;
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const { currentMember } = useFamily();

  const allGoals = getAllGoals();
  const goal = allGoals.find((g) => g.id === goalId);
  
  const [milestones, setMilestones] = useState(goal?.milestones || []);

  const memberColor = currentMember?.color || "#7A6F9B";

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
  const completedMilestones = milestones.filter((m) => m.completed).length;

  const handleToggleMilestone = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setMilestones((prev) =>
      prev.map((m) => (m.id === id ? { ...m, completed: !m.completed } : m))
    );
  };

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
                onPress={() => handleToggleMilestone(milestone.id)}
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
