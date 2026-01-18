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

export interface Task {
  id: string;
  title: string;
  time?: string;
  category: "health" | "financial" | "personal" | "family";
  completed: boolean;
  memberId: string;
}

interface TaskCardProps {
  task: Task;
  memberColor: string;
  onToggle: (id: string) => void;
}

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.3,
  stiffness: 150,
  overshootClamping: true,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const getCategoryIcon = (category: Task["category"]): keyof typeof Feather.glyphMap => {
  switch (category) {
    case "health":
      return "heart";
    case "financial":
      return "dollar-sign";
    case "personal":
      return "user";
    case "family":
      return "users";
    default:
      return "check-circle";
  }
};

export function TaskCard({ task, memberColor, onToggle }: TaskCardProps) {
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
    Haptics.impactAsync(
      task.completed
        ? Haptics.ImpactFeedbackStyle.Light
        : Haptics.ImpactFeedbackStyle.Medium
    );
    onToggle(task.id);
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.card,
        {
          backgroundColor: theme.backgroundDefault,
          borderColor: theme.border,
          opacity: task.completed ? 0.7 : 1,
        },
        animatedStyle,
      ]}
      testID={`task-card-${task.id}`}
    >
      <View
        style={[
          styles.checkbox,
          {
            borderColor: task.completed ? memberColor : theme.border,
            backgroundColor: task.completed ? memberColor : "transparent",
          },
        ]}
      >
        {task.completed ? (
          <Feather name="check" size={14} color="#FFFFFF" />
        ) : null}
      </View>
      <View style={styles.content}>
        <ThemedText
          type="body"
          style={[
            styles.title,
            {
              color: theme.text,
              textDecorationLine: task.completed ? "line-through" : "none",
            },
          ]}
        >
          {task.title}
        </ThemedText>
        {task.time ? (
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {task.time}
          </ThemedText>
        ) : null}
      </View>
      <View style={[styles.categoryIcon, { backgroundColor: memberColor + "15" }]}>
        <Feather name={getCategoryIcon(task.category)} size={16} color={memberColor} />
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    gap: Spacing.md,
    ...Shadows.sm,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    gap: Spacing.xs,
  },
  title: {
    fontWeight: "500",
  },
  categoryIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
});
