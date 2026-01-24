import React, { useState, useEffect } from "react";
import { StyleSheet, View, Modal, Pressable, TextInput, ScrollView, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import { Image } from "expo-image";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, FamilyColors } from "@/constants/theme";

const ROLES = [
  { key: "mom", label: "Mom", color: FamilyColors.mom, avatar: "avatar-mom" },
  { key: "dad", label: "Dad", color: FamilyColors.dad, avatar: "avatar-dad" },
  { key: "son", label: "Son", color: FamilyColors.son, avatar: "avatar-son" },
  { key: "daughter", label: "Daughter", color: FamilyColors.daughter, avatar: "avatar-daughter" },
  { key: "grandparent", label: "Grandparent", color: "#7A6F9B", avatar: "avatar-default" },
  { key: "other", label: "Other", color: "#5B9A9A", avatar: "avatar-default" },
];

const COLORS = [
  { key: "terracotta", value: FamilyColors.mom, label: "Terracotta" },
  { key: "sage", value: FamilyColors.dad, label: "Sage" },
  { key: "sky", value: FamilyColors.son, label: "Sky Blue" },
  { key: "orchid", value: FamilyColors.daughter, label: "Orchid" },
  { key: "purple", value: "#7A6F9B", label: "Purple" },
  { key: "teal", value: "#5B9A9A", label: "Teal" },
];

function getRoleByLabel(label: string) {
  return ROLES.find(r => r.label === label) || ROLES[5];
}

interface FamilyMemberData {
  id?: string;
  name: string;
  role: string;
  age?: number;
  color: string;
  avatarUri?: string;
  avatarUrl?: string;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  onSave: (member: FamilyMemberData) => void;
  onDelete?: (memberId: string) => void;
  initialData?: FamilyMemberData;
}

export function AddFamilyMemberModal({
  visible,
  onClose,
  onSave,
  onDelete,
  initialData,
}: Props) {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const [name, setName] = useState("");
  const [role, setRole] = useState("Son");
  const [age, setAge] = useState("");
  const [color, setColor] = useState(FamilyColors.son);
  const [avatarUri, setAvatarUri] = useState<string | undefined>(undefined);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setRole(initialData.role);
      setAge(initialData.age ? String(initialData.age) : "");
      setColor(initialData.color);
      setAvatarUri(initialData.avatarUri);
    } else {
      setName("");
      setRole("Son");
      setAge("");
      setColor(FamilyColors.son);
      setAvatarUri(undefined);
    }
  }, [initialData, visible]);

  const handleRoleChange = (newRole: string) => {
    setRole(newRole);
    const roleData = getRoleByLabel(newRole);
    setColor(roleData.color);
  };

  const handlePickImage = async () => {
    if (Platform.OS === "web") {
      return;
    }
    
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setAvatarUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!name.trim() || isSaving) return;
    setIsSaving(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    let finalAvatarUri = avatarUri;
    
    if (avatarUri && avatarUri.startsWith("file://") && Platform.OS !== "web") {
      try {
        const base64 = await FileSystem.readAsStringAsync(avatarUri, {
          encoding: "base64",
        });
        finalAvatarUri = `data:image/jpeg;base64,${base64}`;
      } catch (error) {
        console.log("Failed to convert image to base64:", error);
      }
    }
    
    const roleData = getRoleByLabel(role);
    onSave({
      id: initialData?.id,
      name: name.trim(),
      role,
      age: age ? Number(age) : undefined,
      color,
      avatarUri: finalAvatarUri,
      avatarUrl: roleData.avatar,
    });
    setIsSaving(false);
    onClose();
  };

  const handleDelete = () => {
    if (initialData?.id && onDelete) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      onDelete(initialData.id);
      onClose();
    }
  };

  const isValid = name.trim().length > 0;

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
              {initialData ? "Edit Member" : "Add Member"}
            </ThemedText>
            <Pressable
              onPress={handleSave}
              style={styles.headerButton}
              disabled={!isValid}
            >
              <ThemedText
                type="body"
                style={{ color: isValid ? color : theme.textSecondary, fontWeight: "600" }}
              >
                Save
              </ThemedText>
            </Pressable>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.avatarSection}>
              <Pressable
                onPress={handlePickImage}
                style={[
                  styles.avatarPicker,
                  { backgroundColor: color + "20", borderColor: color },
                ]}
                testID="avatar-picker"
              >
                {avatarUri ? (
                  <Image
                    source={{ uri: avatarUri }}
                    style={styles.avatarImage}
                    contentFit="cover"
                  />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Feather name="camera" size={28} color={color} />
                    <ThemedText type="small" style={{ color: color, marginTop: Spacing.xs }}>
                      Add Photo
                    </ThemedText>
                  </View>
                )}
              </Pressable>
              {Platform.OS === "web" ? (
                <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: "center", marginTop: Spacing.sm }}>
                  Run in Expo Go to add photos
                </ThemedText>
              ) : null}
            </View>

            <View style={styles.section}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                Name
              </ThemedText>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="e.g., John"
                placeholderTextColor={theme.textSecondary}
                style={[
                  styles.input,
                  { backgroundColor: theme.backgroundDefault, borderColor: theme.border, color: theme.text },
                ]}
                testID="member-name-input"
              />
            </View>

            <View style={styles.section}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                Role
              </ThemedText>
              <View style={styles.roleRow}>
                {ROLES.map((r) => (
                  <Pressable
                    key={r.key}
                    onPress={() => handleRoleChange(r.label)}
                    style={[
                      styles.roleChip,
                      {
                        backgroundColor: role === r.label ? r.color + "20" : theme.backgroundDefault,
                        borderColor: role === r.label ? r.color : theme.border,
                      },
                    ]}
                  >
                    <ThemedText
                      type="small"
                      style={{ color: role === r.label ? r.color : theme.text }}
                    >
                      {r.label}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                Age (optional)
              </ThemedText>
              <TextInput
                value={age}
                onChangeText={setAge}
                placeholder="e.g., 12"
                placeholderTextColor={theme.textSecondary}
                keyboardType="numeric"
                style={[
                  styles.input,
                  { backgroundColor: theme.backgroundDefault, borderColor: theme.border, color: theme.text },
                ]}
                testID="member-age-input"
              />
            </View>

            <View style={styles.section}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                Profile Color
              </ThemedText>
              <View style={styles.colorRow}>
                {COLORS.map((c) => (
                  <Pressable
                    key={c.key}
                    onPress={() => setColor(c.value)}
                    style={[
                      styles.colorChip,
                      {
                        backgroundColor: c.value,
                        borderWidth: color === c.value ? 3 : 0,
                        borderColor: theme.text,
                      },
                    ]}
                  >
                    {color === c.value ? (
                      <Feather name="check" size={16} color="#FFFFFF" />
                    ) : null}
                  </Pressable>
                ))}
              </View>
            </View>

            {initialData?.id && onDelete ? (
              <Pressable
                onPress={handleDelete}
                style={[styles.deleteButton, { borderColor: theme.error }]}
              >
                <Feather name="trash-2" size={18} color={theme.error} />
                <ThemedText type="body" style={{ color: theme.error, fontWeight: "500" }}>
                  Remove Member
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
  avatarSection: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  avatarPicker: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderStyle: "dashed",
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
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
  roleRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  roleChip: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  colorRow: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  colorChip: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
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
