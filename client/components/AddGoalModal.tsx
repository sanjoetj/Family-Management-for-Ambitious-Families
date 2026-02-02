import React, { useState, useEffect } from "react";
import { StyleSheet, View, Modal, Pressable, TextInput, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

const CATEGORIES = [
  { key: "financial", label: "Financial", icon: "trending-up" },
  { key: "health", label: "Health", icon: "activity" },
  { key: "education", label: "Education", icon: "book" },
  { key: "career", label: "Career", icon: "briefcase" },
  { key: "family", label: "Family", icon: "users" },
  { key: "personal", label: "Personal", icon: "star" },
  { key: "fitness", label: "Fitness", icon: "target" },
  { key: "hobby", label: "Hobby", icon: "heart" },
];

const UNITS = ["$", "%", "days", "miles", "books", "levels", "items"];

interface MilestoneInput {
  id: string;
  title: string;
}

type GoalCategory = "financial" | "health" | "education" | "career" | "family" | "personal" | "fitness" | "hobby";

interface GoalData {
  id?: string;
  title: string;
  description: string;
  category: GoalCategory;
  target: number;
  unit: string;
  progress?: number;
  createdAt?: string;
  targetDate?: string;
  milestones?: { title: string; completed: boolean }[];
}

interface Props {
  visible: boolean;
  onClose: () => void;
  onSave: (goal: GoalData) => void;
  onDelete?: (goalId: string) => void;
  initialData?: GoalData;
  memberColor: string;
}

export function AddGoalModal({
  visible,
  onClose,
  onSave,
  onDelete,
  initialData,
  memberColor,
}: Props) {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<GoalCategory>("financial");
  const [target, setTarget] = useState("");
  const [unit, setUnit] = useState("$");
  const [progress, setProgress] = useState("");
  const [startDate, setStartDate] = useState("");
  const [targetDateInput, setTargetDateInput] = useState("");
  const [milestones, setMilestones] = useState<MilestoneInput[]>([]);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState("");

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setDescription(initialData.description);
      setCategory(initialData.category);
      setTarget(String(initialData.target));
      setUnit(initialData.unit);
      setProgress(initialData.progress !== undefined ? String(initialData.progress) : "0");
      setStartDate(initialData.createdAt ? formatDateForInput(initialData.createdAt) : getTodayString());
      setTargetDateInput(initialData.targetDate ? formatDateForInput(initialData.targetDate) : "");
      setMilestones([]);
    } else {
      setTitle("");
      setDescription("");
      setCategory("financial");
      setTarget("");
      setUnit("$");
      setProgress("0");
      setStartDate(getTodayString());
      setTargetDateInput("");
      setMilestones([]);
    }
    setNewMilestoneTitle("");
  }, [initialData, visible]);

  const handleAddMilestone = () => {
    if (!newMilestoneTitle.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setMilestones([...milestones, { id: `temp-${Date.now()}`, title: newMilestoneTitle.trim() }]);
    setNewMilestoneTitle("");
  };

  const handleRemoveMilestone = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setMilestones(milestones.filter((m) => m.id !== id));
  };

  function getTodayString(): string {
    const today = new Date();
    return `${today.getMonth() + 1}/${today.getDate()}/${today.getFullYear()}`;
  }

  function formatDateForInput(dateStr: string): string {
    try {
      const date = new Date(dateStr);
      return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
    } catch {
      return dateStr;
    }
  }

  function parseInputDate(input: string): string | undefined {
    if (!input.trim()) return undefined;
    const parts = input.split("/");
    if (parts.length === 3) {
      const [month, day, year] = parts;
      return new Date(Number(year), Number(month) - 1, Number(day)).toISOString();
    }
    return undefined;
  }

  const handleSave = () => {
    if (!title.trim() || !target) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSave({
      id: initialData?.id,
      title: title.trim(),
      description: description.trim(),
      category,
      target: Number(target),
      unit,
      progress: initialData ? Number(progress) : 0,
      createdAt: parseInputDate(startDate) || new Date().toISOString(),
      targetDate: parseInputDate(targetDateInput),
      milestones: milestones.map((m) => ({ title: m.title, completed: false })),
    });
    onClose();
  };

  const handleDelete = () => {
    if (initialData?.id && onDelete) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      onDelete(initialData.id);
      onClose();
    }
  };

  const isValid = title.trim() && target && Number(target) > 0;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={[styles.overlay, { backgroundColor: "rgba(0,0,0,0.5)" }]}>
        <View
          style={[
            styles.container,
            {
              backgroundColor: theme.backgroundRoot,
              paddingBottom: insets.bottom + Spacing.lg,
            },
          ]}
        >
          <View style={[styles.header, { borderBottomColor: theme.border }]}>
            <Pressable onPress={onClose} style={styles.headerButton}>
              <ThemedText type="body" style={{ color: theme.textSecondary }}>
                Cancel
              </ThemedText>
            </Pressable>
            <ThemedText type="h4" style={{ color: theme.text }}>
              {initialData ? "Edit Goal" : "New Goal"}
            </ThemedText>
            <Pressable
              onPress={handleSave}
              style={styles.headerButton}
              disabled={!isValid}
            >
              <ThemedText
                type="body"
                style={{ color: isValid ? memberColor : theme.textSecondary, fontWeight: "600" }}
              >
                Save
              </ThemedText>
            </Pressable>
          </View>

          <KeyboardAwareScrollViewCompat 
            style={styles.content} 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.contentContainer}
            bottomOffset={20}
          >
            <View style={styles.section}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                Goal Title
              </ThemedText>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="e.g., Save for vacation"
                placeholderTextColor={theme.textSecondary}
                style={[
                  styles.input,
                  { backgroundColor: theme.backgroundDefault, borderColor: theme.border, color: theme.text },
                ]}
                testID="goal-title-input"
              />
            </View>

            <View style={styles.section}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                Description
              </ThemedText>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Brief description of your goal"
                placeholderTextColor={theme.textSecondary}
                style={[
                  styles.input,
                  { backgroundColor: theme.backgroundDefault, borderColor: theme.border, color: theme.text },
                ]}
                testID="goal-description-input"
              />
            </View>

            <View style={styles.section}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                Category
              </ThemedText>
              <View style={styles.categoryGrid}>
                {CATEGORIES.map((cat) => (
                  <Pressable
                    key={cat.key}
                    onPress={() => setCategory(cat.key as GoalCategory)}
                    style={[
                      styles.categoryChip,
                      {
                        backgroundColor: category === cat.key ? memberColor + "20" : theme.backgroundDefault,
                        borderColor: category === cat.key ? memberColor : theme.border,
                      },
                    ]}
                  >
                    <Feather
                      name={cat.icon as any}
                      size={16}
                      color={category === cat.key ? memberColor : theme.textSecondary}
                    />
                    <ThemedText
                      type="small"
                      style={{ color: category === cat.key ? memberColor : theme.text }}
                    >
                      {cat.label}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.section, { flex: 1 }]}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                  Target
                </ThemedText>
                <TextInput
                  value={target}
                  onChangeText={setTarget}
                  placeholder="100"
                  placeholderTextColor={theme.textSecondary}
                  keyboardType="numeric"
                  style={[
                    styles.input,
                    { backgroundColor: theme.backgroundDefault, borderColor: theme.border, color: theme.text },
                  ]}
                  testID="goal-target-input"
                />
              </View>
              <View style={[styles.section, { flex: 1 }]}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                  Unit
                </ThemedText>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.unitRow}>
                    {UNITS.map((u) => (
                      <Pressable
                        key={u}
                        onPress={() => setUnit(u)}
                        style={[
                          styles.unitChip,
                          {
                            backgroundColor: unit === u ? memberColor : theme.backgroundDefault,
                            borderColor: unit === u ? memberColor : theme.border,
                          },
                        ]}
                      >
                        <ThemedText
                          type="small"
                          style={{ color: unit === u ? "#FFFFFF" : theme.text }}
                        >
                          {u}
                        </ThemedText>
                      </Pressable>
                    ))}
                  </View>
                </ScrollView>
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.section, { flex: 1 }]}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                  Start Date (MM/DD/YYYY)
                </ThemedText>
                <TextInput
                  value={startDate}
                  onChangeText={setStartDate}
                  placeholder="1/18/2026"
                  placeholderTextColor={theme.textSecondary}
                  style={[
                    styles.input,
                    { backgroundColor: theme.backgroundDefault, borderColor: theme.border, color: theme.text },
                  ]}
                  testID="goal-start-date-input"
                />
              </View>
              <View style={[styles.section, { flex: 1 }]}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                  Target Date (MM/DD/YYYY)
                </ThemedText>
                <TextInput
                  value={targetDateInput}
                  onChangeText={setTargetDateInput}
                  placeholder="6/18/2026"
                  placeholderTextColor={theme.textSecondary}
                  style={[
                    styles.input,
                    { backgroundColor: theme.backgroundDefault, borderColor: theme.border, color: theme.text },
                  ]}
                  testID="goal-target-date-input"
                />
              </View>
            </View>

            {initialData ? (
              <View style={styles.section}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                  Current Progress
                </ThemedText>
                <TextInput
                  value={progress}
                  onChangeText={setProgress}
                  placeholder="0"
                  placeholderTextColor={theme.textSecondary}
                  keyboardType="numeric"
                  style={[
                    styles.input,
                    { backgroundColor: theme.backgroundDefault, borderColor: theme.border, color: theme.text },
                  ]}
                  testID="goal-progress-input"
                />
              </View>
            ) : null}

            {!initialData ? (
              <View style={styles.section}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                  Milestones (optional)
                </ThemedText>
                <View style={styles.milestoneInputRow}>
                  <TextInput
                    value={newMilestoneTitle}
                    onChangeText={setNewMilestoneTitle}
                    placeholder="Add a milestone..."
                    placeholderTextColor={theme.textSecondary}
                    style={[
                      styles.input,
                      styles.milestoneInput,
                      { backgroundColor: theme.backgroundDefault, borderColor: theme.border, color: theme.text },
                    ]}
                    testID="new-milestone-input"
                    onSubmitEditing={handleAddMilestone}
                  />
                  <Pressable
                    onPress={handleAddMilestone}
                    disabled={!newMilestoneTitle.trim()}
                    style={[
                      styles.addMilestoneButton,
                      { backgroundColor: newMilestoneTitle.trim() ? memberColor : theme.border },
                    ]}
                  >
                    <Feather name="plus" size={18} color="#FFFFFF" />
                  </Pressable>
                </View>
                {milestones.length > 0 ? (
                  <View style={styles.milestoneList}>
                    {milestones.map((milestone, index) => (
                      <View
                        key={milestone.id}
                        style={[
                          styles.milestoneItem,
                          { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
                        ]}
                      >
                        <View style={styles.milestoneNumber}>
                          <ThemedText type="small" style={{ color: memberColor, fontWeight: "600" }}>
                            {index + 1}
                          </ThemedText>
                        </View>
                        <ThemedText type="body" style={{ color: theme.text, flex: 1 }}>
                          {milestone.title}
                        </ThemedText>
                        <Pressable onPress={() => handleRemoveMilestone(milestone.id)}>
                          <Feather name="x" size={18} color={theme.textSecondary} />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            ) : null}

            {initialData?.id && onDelete ? (
              <Pressable
                onPress={handleDelete}
                style={[styles.deleteButton, { borderColor: theme.error }]}
              >
                <Feather name="trash-2" size={18} color={theme.error} />
                <ThemedText type="body" style={{ color: theme.error, fontWeight: "500" }}>
                  Delete Goal
                </ThemedText>
              </Pressable>
            ) : null}
          </KeyboardAwareScrollViewCompat>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  container: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    maxHeight: "85%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderBottomWidth: 1,
  },
  headerButton: {
    minWidth: 60,
  },
  content: {
    padding: Spacing.lg,
  },
  contentContainer: {
    paddingBottom: Spacing.xl,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  input: {
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    fontSize: 16,
  },
  row: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  unitRow: {
    flexDirection: "row",
    gap: Spacing.xs,
  },
  unitChip: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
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
  milestoneInputRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  milestoneInput: {
    flex: 1,
  },
  addMilestoneButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  milestoneList: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  milestoneItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  milestoneNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.lg,
  },
});
