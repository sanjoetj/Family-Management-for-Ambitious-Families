import React from "react";
import { StyleSheet, Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
  completedDate?: string;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  category: "financial" | "health";
  progress: number;
  target: number;
  unit: string;
  memberId: string;
  milestones: Milestone[];
  createdAt?: string;
  targetDate?: string;
}

interface GoalCardProps {
  goal: Goal;
  memberColor: string;
  onPress: (goal: Goal) => void;
  onLongPress?: (goal: Goal) => void;
}

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.3,
  stiffness: 150,
  overshootClamping: true,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function GoalCard({ goal, memberColor, onPress, onLongPress }: GoalCardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, springConfig);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, springConfig);
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress(goal);
  };

  const handleLongPress = () => {
    if (onLongPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      onLongPress(goal);
    }
  };

  const progressPercent = Math.min((goal.progress / goal.target) * 100, 100);
  const completedMilestones = goal.milestones.filter((m) => m.completed).length;

  return (
    <AnimatedPressable
      onPress={handlePress}
      onLongPress={handleLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.card,
        {
          backgroundColor: theme.backgroundDefault,
          borderColor: theme.border,
        },
        animatedStyle,
      ]}
      testID={`goal-card-${goal.id}`}
    >
      <View style={styles.header}>
        <View style={[styles.categoryBadge, { backgroundColor: memberColor + "15" }]}>
          <Feather
            name={goal.category === "financial" ? "trending-up" : "activity"}
            size={16}
            color={memberColor}
          />
        </View>
        <View style={styles.headerContent}>
          <ThemedText type="h4" style={{ color: theme.text }}>
            {goal.title}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {goal.description}
          </ThemedText>
        </View>
        <Feather name="chevron-right" size={20} color={theme.textSecondary} />
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            Progress
          </ThemedText>
          <ThemedText type="body" style={{ color: memberColor, fontWeight: "600" }}>
            {goal.progress} / {goal.target} {goal.unit}
          </ThemedText>
        </View>
        <View style={[styles.progressBar, { backgroundColor: theme.border }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${progressPercent}%`,
                backgroundColor: memberColor,
              },
            ]}
          />
        </View>
      </View>

      {goal.milestones.length > 0 ? (
        <View style={styles.milestonesSection}>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {completedMilestones} of {goal.milestones.length} milestones completed
          </ThemedText>
        </View>
      ) : null}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.lg,
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    gap: Spacing.md,
    ...Shadows.sm,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  categoryBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  headerContent: {
    flex: 1,
    gap: Spacing.xs,
  },
  progressSection: {
    gap: Spacing.sm,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  milestonesSection: {
    paddingTop: Spacing.xs,
  },
});
