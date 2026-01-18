import React, { useState, useCallback } from "react";
import { StyleSheet, View, FlatList, RefreshControl, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { ThemedText } from "@/components/ThemedText";
import { GoalCard, Goal } from "@/components/GoalCard";
import { SectionHeader } from "@/components/SectionHeader";
import { EmptyState } from "@/components/EmptyState";
import { AddGoalModal } from "@/components/AddGoalModal";
import { useTheme } from "@/hooks/useTheme";
import { useFamily } from "@/context/FamilyContext";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { apiRequest } from "@/lib/query-client";

type FilterType = "all" | "financial" | "health";

export default function GoalsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { currentMember } = useFamily();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<FilterType>("all");
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | undefined>(undefined);

  const memberColor = currentMember?.color || "#7A6F9B";

  const { data: allGoals = [], refetch } = useQuery<Goal[]>({
    queryKey: ["/api/goals", currentMember?.id],
    enabled: !!currentMember,
  });

  const filteredGoals = filter === "all"
    ? allGoals
    : allGoals.filter((g) => g.category === filter);

  const financialGoals = filteredGoals.filter((g) => g.category === "financial");
  const healthGoals = filteredGoals.filter((g) => g.category === "health");

  const createGoalMutation = useMutation({
    mutationFn: async (goal: {
      title: string;
      description: string;
      category: "financial" | "health";
      target: number;
      unit: string;
      createdAt?: string;
      targetDate?: string;
      milestones?: { title: string; completed: boolean }[];
    }) => {
      return apiRequest("POST", "/api/goals", { ...goal, memberId: currentMember?.id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals", currentMember?.id] });
    },
  });

  const updateGoalMutation = useMutation({
    mutationFn: async ({ id, ...goal }: { id: string } & Partial<Goal>) => {
      return apiRequest("PUT", `/api/goals/${id}`, goal);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals", currentMember?.id] });
    },
  });

  const deleteGoalMutation = useMutation({
    mutationFn: async (goalId: string) => {
      return apiRequest("DELETE", `/api/goals/${goalId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals", currentMember?.id] });
    },
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleGoalPress = (goal: Goal) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("GoalDetail", { goalId: goal.id });
  };

  const handleGoalLongPress = (goal: Goal) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setEditingGoal(goal);
    setModalVisible(true);
  };

  const handleFilterChange = (newFilter: FilterType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFilter(newFilter);
  };

  const handleAddGoal = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setEditingGoal(undefined);
    setModalVisible(true);
  };

  const handleSaveGoal = (goalData: {
    id?: string;
    title: string;
    description: string;
    category: "financial" | "health";
    target: number;
    unit: string;
    progress?: number;
    createdAt?: string;
    targetDate?: string;
    milestones?: { title: string; completed: boolean }[];
  }) => {
    if (goalData.id) {
      updateGoalMutation.mutate({
        id: goalData.id,
        title: goalData.title,
        description: goalData.description,
        category: goalData.category,
        target: goalData.target,
        unit: goalData.unit,
        progress: goalData.progress,
        createdAt: goalData.createdAt,
        targetDate: goalData.targetDate,
      });
    } else {
      createGoalMutation.mutate({
        title: goalData.title,
        description: goalData.description,
        category: goalData.category,
        target: goalData.target,
        unit: goalData.unit,
        createdAt: goalData.createdAt,
        targetDate: goalData.targetDate,
        milestones: goalData.milestones,
      });
    }
  };

  const handleDeleteGoal = (goalId: string) => {
    deleteGoalMutation.mutate(goalId);
  };

  const filters: { key: FilterType; label: string }[] = [
    { key: "all", label: "All" },
    { key: "financial", label: "Financial" },
    { key: "health", label: "Health" },
  ];

  const renderHeader = () => (
    <View style={styles.headerRow}>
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
      <Pressable
        onPress={handleAddGoal}
        style={[styles.addButton, { backgroundColor: memberColor }]}
        testID="add-goal-button"
      >
        <Feather name="plus" size={20} color="#FFFFFF" />
      </Pressable>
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
                  <GoalCard 
                    goal={goal} 
                    memberColor={memberColor} 
                    onPress={handleGoalPress}
                    onLongPress={handleGoalLongPress}
                  />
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
                  <GoalCard 
                    goal={goal} 
                    memberColor={memberColor} 
                    onPress={handleGoalPress}
                    onLongPress={handleGoalLongPress}
                  />
                </Animated.View>
              ))}
            </View>
          </Animated.View>
        ) : null}
      </View>
    );
  };

  return (
    <>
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
      <AddGoalModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleSaveGoal}
        onDelete={handleDeleteGoal}
        initialData={editingGoal}
        memberColor={memberColor}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  filterContainer: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  filterButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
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
