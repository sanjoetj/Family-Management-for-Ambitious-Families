import React, { useState, useEffect } from "react";
import { StyleSheet, View, Modal, Pressable, TextInput, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const CATEGORIES = [
  { key: "health", label: "Health", icon: "activity" },
  { key: "work", label: "Work", icon: "briefcase" },
  { key: "school", label: "School", icon: "book" },
  { key: "family", label: "Family", icon: "users" },
  { key: "financial", label: "Financial", icon: "dollar-sign" },
  { key: "personal", label: "Personal", icon: "star" },
];
const RECURRENCE_OPTIONS = [
  { key: "none", label: "No repeat", icon: "x" },
  { key: "daily", label: "Daily", icon: "repeat" },
  { key: "weekly", label: "Weekly", icon: "calendar" },
  { key: "weekdays", label: "Weekdays", icon: "briefcase" },
];

interface EventData {
  id?: string;
  title: string;
  startTime: string;
  endTime: string;
  category: string;
  day: number;
  recurrence?: string;
  description?: string;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  onSave: (event: EventData) => void;
  onDelete?: (eventId: string) => void;
  initialData?: EventData;
  selectedDay: number;
  memberColor: string;
}

export function AddEventModal({
  visible,
  onClose,
  onSave,
  onDelete,
  initialData,
  selectedDay,
  memberColor,
}: Props) {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState("9:00");
  const [startPeriod, setStartPeriod] = useState<"AM" | "PM">("AM");
  const [endTime, setEndTime] = useState("10:00");
  const [endPeriod, setEndPeriod] = useState<"AM" | "PM">("AM");
  const [category, setCategory] = useState("personal");
  const [day, setDay] = useState(selectedDay);
  const [recurrence, setRecurrence] = useState("none");
  const [description, setDescription] = useState("");

  const parseTimeWithPeriod = (timeStr: string): { time: string; period: "AM" | "PM" } => {
    const upperTime = timeStr.toUpperCase();
    if (upperTime.includes("PM")) {
      return { time: timeStr.replace(/\s*(AM|PM)/i, "").trim(), period: "PM" };
    }
    return { time: timeStr.replace(/\s*(AM|PM)/i, "").trim(), period: "AM" };
  };

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      const startParsed = parseTimeWithPeriod(initialData.startTime);
      const endParsed = parseTimeWithPeriod(initialData.endTime);
      setStartTime(startParsed.time);
      setStartPeriod(startParsed.period);
      setEndTime(endParsed.time);
      setEndPeriod(endParsed.period);
      setCategory(initialData.category);
      setDay(initialData.day);
      setRecurrence(initialData.recurrence || "none");
      setDescription(initialData.description || "");
    } else {
      setTitle("");
      setStartTime("9:00");
      setStartPeriod("AM");
      setEndTime("10:00");
      setEndPeriod("AM");
      setCategory("personal");
      setDay(selectedDay);
      setRecurrence("none");
      setDescription("");
    }
  }, [initialData, selectedDay, visible]);

  const handleSave = () => {
    if (!title.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSave({
      id: initialData?.id,
      title: title.trim(),
      startTime: `${startTime} ${startPeriod}`,
      endTime: `${endTime} ${endPeriod}`,
      category,
      day,
      recurrence,
      description: description.trim() || undefined,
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
              {initialData ? "Edit Event" : "New Event"}
            </ThemedText>
            <Pressable
              onPress={handleSave}
              style={styles.headerButton}
              disabled={!title.trim()}
            >
              <ThemedText
                type="body"
                style={{ color: title.trim() ? memberColor : theme.textSecondary, fontWeight: "600" }}
              >
                Save
              </ThemedText>
            </Pressable>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.section}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                Title
              </ThemedText>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Event title"
                placeholderTextColor={theme.textSecondary}
                style={[
                  styles.input,
                  { backgroundColor: theme.backgroundDefault, borderColor: theme.border, color: theme.text },
                ]}
                testID="event-title-input"
              />
            </View>

            <View style={styles.section}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                Day
              </ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.daySelector}>
                  {DAYS.map((d, index) => (
                    <Pressable
                      key={d}
                      onPress={() => setDay(index)}
                      style={[
                        styles.dayChip,
                        {
                          backgroundColor: day === index ? memberColor : theme.backgroundDefault,
                          borderColor: day === index ? memberColor : theme.border,
                        },
                      ]}
                    >
                      <ThemedText
                        type="small"
                        style={{ color: day === index ? "#FFFFFF" : theme.text, fontWeight: "500" }}
                      >
                        {d.slice(0, 3)}
                      </ThemedText>
                    </Pressable>
                  ))}
                </View>
              </ScrollView>
            </View>

            <View style={styles.section}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                Start Time
              </ThemedText>
              <View style={styles.timeRow}>
                <TextInput
                  value={startTime}
                  onChangeText={setStartTime}
                  placeholder="9:00"
                  placeholderTextColor={theme.textSecondary}
                  style={[
                    styles.input,
                    styles.timeInput,
                    { backgroundColor: theme.backgroundDefault, borderColor: theme.border, color: theme.text },
                  ]}
                  testID="event-start-input"
                />
                <View style={styles.periodToggle}>
                  <Pressable
                    onPress={() => setStartPeriod("AM")}
                    style={[
                      styles.periodButton,
                      styles.periodButtonLeft,
                      {
                        backgroundColor: startPeriod === "AM" ? memberColor : theme.backgroundDefault,
                        borderColor: startPeriod === "AM" ? memberColor : theme.border,
                      },
                    ]}
                  >
                    <ThemedText
                      type="small"
                      style={{ color: startPeriod === "AM" ? "#FFFFFF" : theme.text, fontWeight: "600" }}
                    >
                      AM
                    </ThemedText>
                  </Pressable>
                  <Pressable
                    onPress={() => setStartPeriod("PM")}
                    style={[
                      styles.periodButton,
                      styles.periodButtonRight,
                      {
                        backgroundColor: startPeriod === "PM" ? memberColor : theme.backgroundDefault,
                        borderColor: startPeriod === "PM" ? memberColor : theme.border,
                      },
                    ]}
                  >
                    <ThemedText
                      type="small"
                      style={{ color: startPeriod === "PM" ? "#FFFFFF" : theme.text, fontWeight: "600" }}
                    >
                      PM
                    </ThemedText>
                  </Pressable>
                </View>
              </View>
            </View>

            <View style={styles.section}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                End Time
              </ThemedText>
              <View style={styles.timeRow}>
                <TextInput
                  value={endTime}
                  onChangeText={setEndTime}
                  placeholder="10:00"
                  placeholderTextColor={theme.textSecondary}
                  style={[
                    styles.input,
                    styles.timeInput,
                    { backgroundColor: theme.backgroundDefault, borderColor: theme.border, color: theme.text },
                  ]}
                  testID="event-end-input"
                />
                <View style={styles.periodToggle}>
                  <Pressable
                    onPress={() => setEndPeriod("AM")}
                    style={[
                      styles.periodButton,
                      styles.periodButtonLeft,
                      {
                        backgroundColor: endPeriod === "AM" ? memberColor : theme.backgroundDefault,
                        borderColor: endPeriod === "AM" ? memberColor : theme.border,
                      },
                    ]}
                  >
                    <ThemedText
                      type="small"
                      style={{ color: endPeriod === "AM" ? "#FFFFFF" : theme.text, fontWeight: "600" }}
                    >
                      AM
                    </ThemedText>
                  </Pressable>
                  <Pressable
                    onPress={() => setEndPeriod("PM")}
                    style={[
                      styles.periodButton,
                      styles.periodButtonRight,
                      {
                        backgroundColor: endPeriod === "PM" ? memberColor : theme.backgroundDefault,
                        borderColor: endPeriod === "PM" ? memberColor : theme.border,
                      },
                    ]}
                  >
                    <ThemedText
                      type="small"
                      style={{ color: endPeriod === "PM" ? "#FFFFFF" : theme.text, fontWeight: "600" }}
                    >
                      PM
                    </ThemedText>
                  </Pressable>
                </View>
              </View>
            </View>

            <View style={styles.section}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                Category
              </ThemedText>
              <View style={styles.categoryGrid}>
                {CATEGORIES.map((cat) => (
                  <Pressable
                    key={cat.key}
                    onPress={() => setCategory(cat.key)}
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

            <View style={styles.section}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                Repeat
              </ThemedText>
              <View style={styles.categoryGrid}>
                {RECURRENCE_OPTIONS.map((opt) => (
                  <Pressable
                    key={opt.key}
                    onPress={() => setRecurrence(opt.key)}
                    style={[
                      styles.categoryChip,
                      {
                        backgroundColor: recurrence === opt.key ? memberColor + "20" : theme.backgroundDefault,
                        borderColor: recurrence === opt.key ? memberColor : theme.border,
                      },
                    ]}
                  >
                    <Feather
                      name={opt.icon as any}
                      size={16}
                      color={recurrence === opt.key ? memberColor : theme.textSecondary}
                    />
                    <ThemedText
                      type="small"
                      style={{ color: recurrence === opt.key ? memberColor : theme.text }}
                    >
                      {opt.label}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                Description (optional)
              </ThemedText>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Add notes or details about this event..."
                placeholderTextColor={theme.textSecondary}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                style={[
                  styles.textArea,
                  { backgroundColor: theme.backgroundDefault, borderColor: theme.border, color: theme.text },
                ]}
                testID="event-description-input"
              />
            </View>

            {initialData?.id && onDelete ? (
              <Pressable
                onPress={handleDelete}
                style={[styles.deleteButton, { borderColor: theme.error }]}
              >
                <Feather name="trash-2" size={18} color={theme.error} />
                <ThemedText type="body" style={{ color: theme.error, fontWeight: "500" }}>
                  Delete Event
                </ThemedText>
              </Pressable>
            ) : null}
          </ScrollView>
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
  textArea: {
    minHeight: 80,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: 16,
  },
  row: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  timeInput: {
    flex: 1,
  },
  periodToggle: {
    flexDirection: "row",
  },
  periodButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
  },
  periodButtonLeft: {
    borderTopLeftRadius: BorderRadius.sm,
    borderBottomLeftRadius: BorderRadius.sm,
    borderRightWidth: 0,
  },
  periodButtonRight: {
    borderTopRightRadius: BorderRadius.sm,
    borderBottomRightRadius: BorderRadius.sm,
  },
  daySelector: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  dayChip: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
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
  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginTop: Spacing.lg,
  },
});
