import React from "react";
import { StyleSheet, View, Pressable } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

export type EventCategory = "health" | "financial" | "personal" | "family" | "school" | "work";

export interface ScheduleEventData {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  category: string;
  memberId: string;
  day: number;
  date?: string;
  recurrence?: string;
  description?: string;
}

interface ScheduleEventProps {
  event: ScheduleEventData;
  memberColor: string;
  onPress?: (event: ScheduleEventData) => void;
}

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.3,
  stiffness: 150,
  overshootClamping: true,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const getCategoryIcon = (category: string): keyof typeof Feather.glyphMap => {
  switch (category) {
    case "health":
      return "heart";
    case "financial":
      return "dollar-sign";
    case "personal":
      return "user";
    case "family":
      return "users";
    case "school":
      return "book";
    case "work":
      return "briefcase";
    default:
      return "calendar";
  }
};

export function ScheduleEvent({ event, memberColor, onPress }: ScheduleEventProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97, springConfig);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, springConfig);
  };

  return (
    <AnimatedPressable
      onPress={() => onPress?.(event)}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.event,
        {
          backgroundColor: memberColor + "15",
          borderLeftColor: memberColor,
        },
        animatedStyle,
      ]}
      testID={`schedule-event-${event.id}`}
    >
      <View style={styles.eventHeader}>
        <Feather name={getCategoryIcon(event.category)} size={14} color={memberColor} />
        <ThemedText type="small" style={{ color: memberColor, fontWeight: "600" }}>
          {event.startTime} - {event.endTime}
        </ThemedText>
        {event.recurrence && event.recurrence !== "none" ? (
          <View style={[styles.recurrenceBadge, { backgroundColor: memberColor + "20" }]}>
            <Feather name="repeat" size={10} color={memberColor} />
          </View>
        ) : null}
      </View>
      <ThemedText type="body" style={{ color: theme.text, fontWeight: "500" }}>
        {event.title}
      </ThemedText>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  event: {
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderLeftWidth: 3,
    gap: Spacing.xs,
  },
  eventHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  recurrenceBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
});
