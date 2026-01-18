import React, { useState, useCallback } from "react";
import { StyleSheet, View, FlatList, RefreshControl, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { GoalCard, Goal } from "@/components/GoalCard";
import { SectionHeader } from "@/components/SectionHeader";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { useFamily } from "@/context/FamilyContext";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type FilterType = "all" | "financial" | "health";

const getGoals = (memberId: string): Goal[] => {
  const goalsByMember: Record<string, Goal[]> = {
    mom: [
      {
        id: "g1",
        title: "Emergency Fund",
        description: "Build 6 months of expenses",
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
        description: "5 workout days per week",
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
        description: "Save for kids education",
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
    ],
    dad: [
      {
        id: "g4",
        title: "Retirement Contribution",
        description: "Max out 401k this year",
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
        description: "Train for half marathon",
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
        description: "Improve heart health",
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
    ],
    son: [
      {
        id: "g7",
        title: "Save for New Bike",
        description: "Mountain bike goal",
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
        description: "Improve skills for tryouts",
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
    ],
    daughter: [
      {
        id: "g9",
        title: "Save for Art Supplies",
        description: "Professional art kit",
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
        description: "Summer reading challenge",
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
    ],
  };
  return goalsByMember[memberId] || [];
};

export default function GoalsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { currentMember } = useFamily();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [filter, setFilter] = useState<FilterType>("all");
  const [refreshing, setRefreshing] = useState(false);

  const memberColor = currentMember?.color || "#7A6F9B";
  const allGoals = currentMember ? getGoals(currentMember.id) : [];
  
  const filteredGoals = filter === "all"
    ? allGoals
    : allGoals.filter((g) => g.category === filter);

  const financialGoals = filteredGoals.filter((g) => g.category === "financial");
  const healthGoals = filteredGoals.filter((g) => g.category === "health");

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const handleGoalPress = (goal: Goal) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("GoalDetail", { goalId: goal.id });
  };

  const handleFilterChange = (newFilter: FilterType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFilter(newFilter);
  };

  const filters: { key: FilterType; label: string }[] = [
    { key: "all", label: "All" },
    { key: "financial", label: "Financial" },
    { key: "health", label: "Health" },
  ];

  const renderHeader = () => (
    <View style={styles.filterContainer}>
      {filters.map((f) => {
        const isSelected = filter === f.key;
        return (
          <Pressable
            key={f.key}
            onPress={() => handleFilterChange(f.key)}
            style={[
              styles.filterButton,
              {
                backgroundColor: isSelected ? memberColor : theme.backgroundDefault,
                borderColor: isSelected ? memberColor : theme.border,
              },
            ]}
            testID={`filter-${f.key}`}
          >
            <ThemedText
              type="small"
              style={{
                color: isSelected ? "#FFFFFF" : theme.textSecondary,
                fontWeight: "600",
              }}
            >
              {f.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );

  const renderContent = () => {
    if (filteredGoals.length === 0) {
      return (
        <EmptyState
          image={require("../../assets/images/empty-goals.png")}
          title="No goals yet"
          message="Set your first goal to start tracking your progress!"
        />
      );
    }

    return (
      <View style={styles.content}>
        {filter !== "health" && financialGoals.length > 0 ? (
          <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.section}>
            <SectionHeader title="Financial Goals" />
            <View style={styles.goalList}>
              {financialGoals.map((goal, index) => (
                <Animated.View key={goal.id} entering={FadeInDown.delay(150 + index * 50).springify()}>
                  <GoalCard goal={goal} memberColor={memberColor} onPress={handleGoalPress} />
                </Animated.View>
              ))}
            </View>
          </Animated.View>
        ) : null}

        {filter !== "financial" && healthGoals.length > 0 ? (
          <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.section}>
            <SectionHeader title="Health Goals" />
            <View style={styles.goalList}>
              {healthGoals.map((goal, index) => (
                <Animated.View key={goal.id} entering={FadeInDown.delay(250 + index * 50).springify()}>
                  <GoalCard goal={goal} memberColor={memberColor} onPress={handleGoalPress} />
                </Animated.View>
              ))}
            </View>
          </Animated.View>
        ) : null}
      </View>
    );
  };

  return (
    <FlatList
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.lg,
        paddingBottom: tabBarHeight + Spacing["2xl"],
        paddingHorizontal: Spacing.lg,
        flexGrow: 1,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      data={[{ key: "content" }]}
      renderItem={() => renderContent()}
      ListHeaderComponent={renderHeader}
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
  filterContainer: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  filterButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  content: {
    flex: 1,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  goalList: {
    gap: Spacing.md,
  },
});
