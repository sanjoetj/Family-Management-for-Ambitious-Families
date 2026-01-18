import React from "react";
import { StyleSheet, View, Modal, Pressable, Switch } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

type ThemeMode = "light" | "dark" | "system";

interface Props {
  visible: boolean;
  onClose: () => void;
  type: "notifications" | "appearance" | "privacy" | "help";
  memberColor: string;
  notificationsEnabled?: boolean;
  onToggleNotifications?: (value: boolean) => void;
  themeMode?: ThemeMode;
  onChangeTheme?: (mode: ThemeMode) => void;
}

export function SettingsModal({
  visible,
  onClose,
  type,
  memberColor,
  notificationsEnabled,
  onToggleNotifications,
  themeMode,
  onChangeTheme,
}: Props) {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();

  const getTitle = () => {
    switch (type) {
      case "notifications":
        return "Notifications";
      case "appearance":
        return "Appearance";
      case "privacy":
        return "Privacy";
      case "help":
        return "Help & Support";
      default:
        return "Settings";
    }
  };

  const handleThemeChange = (mode: ThemeMode) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onChangeTheme?.(mode);
  };

  const renderContent = () => {
    switch (type) {
      case "notifications":
        return (
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Feather name="bell" size={20} color={memberColor} />
              <View style={styles.settingText}>
                <ThemedText type="body" style={{ color: theme.text }}>
                  Push Notifications
                </ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Receive reminders for tasks and goals
                </ThemedText>
              </View>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={onToggleNotifications}
              trackColor={{ false: theme.border, true: memberColor }}
              thumbColor="#FFFFFF"
            />
          </View>
        );

      case "appearance":
        return (
          <View style={styles.themeSection}>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.md }}>
              Choose your preferred theme
            </ThemedText>
            {(["system", "light", "dark"] as ThemeMode[]).map((mode) => (
              <Pressable
                key={mode}
                onPress={() => handleThemeChange(mode)}
                style={[
                  styles.themeOption,
                  {
                    backgroundColor: themeMode === mode ? memberColor + "15" : theme.backgroundDefault,
                    borderColor: themeMode === mode ? memberColor : theme.border,
                  },
                ]}
                testID={`theme-${mode}`}
              >
                <View style={[styles.themeIcon, { backgroundColor: memberColor + "20" }]}>
                  <Feather
                    name={mode === "system" ? "smartphone" : mode === "light" ? "sun" : "moon"}
                    size={20}
                    color={memberColor}
                  />
                </View>
                <View style={styles.themeText}>
                  <ThemedText type="body" style={{ color: theme.text, textTransform: "capitalize" }}>
                    {mode}
                  </ThemedText>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    {mode === "system"
                      ? "Match device settings"
                      : mode === "light"
                        ? "Always use light theme"
                        : "Always use dark theme"}
                  </ThemedText>
                </View>
                {themeMode === mode ? (
                  <Feather name="check" size={20} color={memberColor} />
                ) : null}
              </Pressable>
            ))}
          </View>
        );

      case "privacy":
        return (
          <View style={styles.infoSection}>
            <View style={[styles.infoCard, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
              <Feather name="shield" size={24} color={memberColor} />
              <ThemedText type="body" style={{ color: theme.text, textAlign: "center", marginTop: Spacing.md }}>
                Your data stays on your device
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: "center", marginTop: Spacing.xs }}>
                Family Dashboard keeps all your information private and secure on this device.
              </ThemedText>
            </View>
          </View>
        );

      case "help":
        return (
          <View style={styles.infoSection}>
            <View style={[styles.infoCard, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
              <Feather name="help-circle" size={24} color={memberColor} />
              <ThemedText type="body" style={{ color: theme.text, textAlign: "center", marginTop: Spacing.md }}>
                Need help?
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: "center", marginTop: Spacing.xs }}>
                Tap on any goal or schedule item to view details and make changes. Switch between family members using the Profile tab.
              </ThemedText>
            </View>
          </View>
        );

      default:
        return null;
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
            <View style={styles.headerButton} />
            <ThemedText type="h4" style={{ color: theme.text }}>
              {getTitle()}
            </ThemedText>
            <Pressable onPress={onClose} style={styles.headerButton}>
              <ThemedText type="body" style={{ color: memberColor, fontWeight: "600" }}>
                Done
              </ThemedText>
            </Pressable>
          </View>

          <View style={styles.content}>{renderContent()}</View>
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
    maxHeight: "70%",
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
    alignItems: "flex-end",
  },
  content: {
    padding: Spacing.lg,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  settingInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    flex: 1,
  },
  settingText: {
    flex: 1,
  },
  themeSection: {
    gap: Spacing.sm,
  },
  themeOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: Spacing.md,
  },
  themeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  themeText: {
    flex: 1,
  },
  infoSection: {
    alignItems: "center",
  },
  infoCard: {
    width: "100%",
    alignItems: "center",
    padding: Spacing["2xl"],
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
});
