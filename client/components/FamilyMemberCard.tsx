import React from "react";
import { StyleSheet, Pressable, View } from "react-native";
import { Image } from "expo-image";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  WithSpringConfig,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { FamilyMember } from "@/constants/familyData";

interface FamilyMemberCardProps {
  member: FamilyMember;
  onPress: () => void;
  size?: "large" | "small";
}

const springConfig: WithSpringConfig = {
  damping: 15,
  mass: 0.3,
  stiffness: 150,
  overshootClamping: true,
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function FamilyMemberCard({ member, onPress, size = "large" }: FamilyMemberCardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.96, springConfig);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, springConfig);
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const isLarge = size === "large";
  const avatarSize = isLarge ? 80 : 56;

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
        },
        isLarge ? styles.cardLarge : styles.cardSmall,
        animatedStyle,
      ]}
      testID={`family-member-card-${member.id}`}
    >
      <View
        style={[
          styles.avatarContainer,
          {
            width: avatarSize + 8,
            height: avatarSize + 8,
            borderRadius: (avatarSize + 8) / 2,
            backgroundColor: member.color + "20",
          },
        ]}
      >
        <Image
          source={member.avatarUri ? { uri: member.avatarUri } : member.avatar}
          style={[
            styles.avatar,
            {
              width: avatarSize,
              height: avatarSize,
              borderRadius: avatarSize / 2,
            },
          ]}
          contentFit="cover"
        />
      </View>
      <ThemedText
        type={isLarge ? "h3" : "body"}
        style={[styles.name, { color: theme.text }]}
      >
        {member.name}
      </ThemedText>
      <ThemedText
        type="small"
        style={[styles.role, { color: theme.textSecondary }]}
      >
        {member.age ? `${member.role}, ${member.age}` : member.role}
      </ThemedText>
      <View style={[styles.colorIndicator, { backgroundColor: member.color }]} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: BorderRadius.xl,
    ...Shadows.md,
  },
  cardLarge: {
    padding: Spacing["2xl"],
    gap: Spacing.sm,
  },
  cardSmall: {
    padding: Spacing.lg,
    gap: Spacing.xs,
  },
  avatarContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xs,
  },
  avatar: {
    backgroundColor: "#E8E3D8",
  },
  name: {
    fontWeight: "600",
    textAlign: "center",
  },
  role: {
    textAlign: "center",
  },
  colorIndicator: {
    width: 24,
    height: 4,
    borderRadius: 2,
    marginTop: Spacing.xs,
  },
});
