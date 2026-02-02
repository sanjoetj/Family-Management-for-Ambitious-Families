import React, { useState, useEffect } from "react";
import { StyleSheet, View, Pressable, Dimensions, Platform, Linking } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation, CommonActions } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Image } from "expo-image";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { requestNotificationPermissions, checkNotificationPermissions } from "@/lib/notifications";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { SettingsModal } from "@/components/SettingsModal";
import { AddFamilyMemberModal } from "@/components/AddFamilyMemberModal";
import { useTheme } from "@/hooks/useTheme";
import { useFamily } from "@/context/FamilyContext";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { FamilyMember } from "@/constants/familyData";
import { apiRequest, getFamilyCode } from "@/lib/query-client";
import { useFamilyCode } from "@/context/FamilyCodeContext";

const { width } = Dimensions.get("window");
const CARD_GAP = Spacing.md;

type SettingsType = "notifications" | "appearance" | "privacy" | "help";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, mode, setMode } = useTheme();
  const { currentMember, allMembers, setCurrentMemberId } = useFamily();
  const { familyCode, clearFamilyCode } = useFamilyCode();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const queryClient = useQueryClient();
  const [settingsModal, setSettingsModal] = useState<SettingsType | null>(null);
  const [memberModalVisible, setMemberModalVisible] = useState(false);
  const [editingMember, setEditingMember] = useState<FamilyMember | undefined>(undefined);

  const memberColor = currentMember?.color || "#7A6F9B";

  const { data: settings } = useQuery<{ notificationsEnabled: boolean }>({
    queryKey: ["/api/settings", currentMember?.id],
    enabled: !!currentMember,
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (notificationsEnabled: boolean) => {
      return apiRequest("PATCH", `/api/settings/${currentMember?.id}`, { notificationsEnabled });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings", currentMember?.id] });
    },
  });

  const createMemberMutation = useMutation({
    mutationFn: async (member: { name: string; role: string; age?: number; color: string; avatarUri?: string; avatarUrl?: string }) => {
      return apiRequest("POST", "/api/family-members", member);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/family-members"] });
    },
  });

  const updateMemberMutation = useMutation({
    mutationFn: async ({ id, ...member }: { id: string; name: string; role: string; age?: number; color: string; avatarUri?: string; avatarUrl?: string }) => {
      return apiRequest("PUT", `/api/family-members/${id}`, member);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/family-members"] });
    },
  });

  const deleteMemberMutation = useMutation({
    mutationFn: async (memberId: string) => {
      return apiRequest("DELETE", `/api/family-members/${memberId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/family-members"] });
    },
  });

  const handleSwitchMember = (member: FamilyMember) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setCurrentMemberId(member.id);
  };

  const handleEditMember = (member: FamilyMember) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditingMember(member);
    setMemberModalVisible(true);
  };

  const handleAddMember = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setEditingMember(undefined);
    setMemberModalVisible(true);
  };

  const handleSaveMember = (memberData: { id?: string; name: string; role: string; age?: number; color: string; avatarUri?: string; avatarUrl?: string }) => {
    if (memberData.id) {
      updateMemberMutation.mutate({
        id: memberData.id,
        name: memberData.name,
        role: memberData.role,
        age: memberData.age,
        color: memberData.color,
        avatarUri: memberData.avatarUri,
        avatarUrl: memberData.avatarUrl,
      });
    } else {
      createMemberMutation.mutate({
        name: memberData.name,
        role: memberData.role,
        age: memberData.age,
        color: memberData.color,
        avatarUrl: memberData.avatarUrl,
        avatarUri: memberData.avatarUri,
      });
    }
  };

  const handleDeleteMember = (memberId: string) => {
    deleteMemberMutation.mutate(memberId);
  };

  const handleLogout = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: "FamilySelection" }],
      })
    );
  };

  const handleChangeFamily = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await clearFamilyCode();
  };

  const handleSettingsPress = (type: SettingsType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSettingsModal(type);
  };

  const handleToggleNotifications = async (value: boolean) => {
    if (value) {
      const granted = await requestNotificationPermissions();
      if (!granted) {
        if (Platform.OS !== "web") {
          try {
            await Linking.openSettings();
          } catch (error) {
            // Settings not available
          }
        }
        return;
      }
    }
    updateSettingsMutation.mutate(value);
  };

  const settingsItems = [
    { id: "notifications" as const, icon: "bell" as const, label: "Notifications" },
    { id: "appearance" as const, icon: "moon" as const, label: "Appearance" },
    { id: "privacy" as const, icon: "lock" as const, label: "Privacy" },
    { id: "help" as const, icon: "help-circle" as const, label: "Help & Support" },
  ];

  return (
    <>
      <KeyboardAwareScrollViewCompat
        style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing["2xl"],
          paddingHorizontal: Spacing.lg,
        }}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
      >
        {currentMember ? (
          <Animated.View
            entering={FadeInDown.delay(100).springify()}
            style={[styles.profileCard, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}
          >
            <Pressable
              onPress={() => handleEditMember(currentMember)}
              style={styles.editButton}
            >
              <Feather name="edit-2" size={16} color={memberColor} />
            </Pressable>
            <View
              style={[
                styles.avatarContainer,
                {
                  backgroundColor: memberColor + "20",
                },
              ]}
            >
              <Image
                source={currentMember.avatarUri ? { uri: currentMember.avatarUri } : currentMember.avatar}
                style={styles.avatar}
                contentFit="cover"
              />
            </View>
            <ThemedText type="h2" style={{ color: theme.text }}>
              {currentMember.name}
            </ThemedText>
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              {currentMember.age ? `${currentMember.role}, ${currentMember.age} years old` : currentMember.role}
            </ThemedText>
            <View style={[styles.colorBar, { backgroundColor: memberColor }]} />
          </Animated.View>
        ) : null}

        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText type="h4" style={[styles.sectionTitle, { color: theme.text }]}>
              Family Members
            </ThemedText>
            <Pressable
              onPress={handleAddMember}
              style={[styles.addMemberButton, { backgroundColor: memberColor }]}
            >
              <Feather name="plus" size={16} color="#FFFFFF" />
            </Pressable>
          </View>
          <View style={styles.familyGrid}>
            {allMembers.map((member) => (
              <Pressable
                key={member.id}
                onPress={() => handleSwitchMember(member)}
                onLongPress={() => handleEditMember(member)}
                style={({ pressed }) => [
                  styles.miniCard,
                  {
                    backgroundColor: theme.backgroundDefault,
                    borderColor: member.id === currentMember?.id ? member.color : theme.border,
                    borderWidth: member.id === currentMember?.id ? 2 : 1,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
                testID={`switch-member-${member.id}`}
              >
                <Image
                  source={member.avatarUri ? { uri: member.avatarUri } : member.avatar}
                  style={styles.miniAvatar}
                  contentFit="cover"
                />
                <ThemedText
                  type="small"
                  style={{
                    color: member.id === currentMember?.id ? member.color : theme.text,
                    fontWeight: member.id === currentMember?.id ? "600" : "400",
                  }}
                >
                  {member.name}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.section}>
          <ThemedText type="h4" style={[styles.sectionTitle, { color: theme.text }]}>
            Settings
          </ThemedText>
          <View style={[styles.settingsCard, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
            {settingsItems.map((item, index) => (
              <Pressable
                key={item.id}
                onPress={() => handleSettingsPress(item.id)}
                style={({ pressed }) => [
                  styles.settingsItem,
                  {
                    borderBottomColor: theme.border,
                    borderBottomWidth: index < settingsItems.length - 1 ? 1 : 0,
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
                testID={`settings-${item.id}`}
              >
                <View style={[styles.settingsIcon, { backgroundColor: memberColor + "15" }]}>
                  <Feather name={item.icon} size={18} color={memberColor} />
                </View>
                <ThemedText type="body" style={{ color: theme.text, flex: 1 }}>
                  {item.label}
                </ThemedText>
                <Feather name="chevron-right" size={20} color={theme.textSecondary} />
              </Pressable>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).springify()} style={styles.section}>
          <View style={[styles.familyCodeCard, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
            <View style={styles.familyCodeInfo}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Family Code
              </ThemedText>
              <ThemedText type="h4" style={{ color: memberColor }}>
                {familyCode}
              </ThemedText>
            </View>
            <Pressable
              onPress={handleChangeFamily}
              style={[styles.changeFamilyButton, { borderColor: theme.border }]}
              testID="change-family-button"
            >
              <Feather name="users" size={16} color={theme.textSecondary} />
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Change
              </ThemedText>
            </Pressable>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(500).springify()} style={styles.section}>
          <Pressable
            onPress={handleLogout}
            style={({ pressed }) => [
              styles.logoutButton,
              {
                backgroundColor: theme.backgroundDefault,
                borderColor: theme.error,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
            testID="logout-button"
          >
            <Feather name="log-out" size={18} color={theme.error} />
            <ThemedText type="body" style={{ color: theme.error, fontWeight: "500" }}>
              Switch Account
            </ThemedText>
          </Pressable>
        </Animated.View>
      </KeyboardAwareScrollViewCompat>

      {settingsModal ? (
        <SettingsModal
          visible={!!settingsModal}
          onClose={() => setSettingsModal(null)}
          type={settingsModal}
          memberColor={memberColor}
          notificationsEnabled={settings?.notificationsEnabled ?? false}
          onToggleNotifications={handleToggleNotifications}
          themeMode={mode}
          onChangeTheme={setMode}
        />
      ) : null}

      <AddFamilyMemberModal
        visible={memberModalVisible}
        onClose={() => setMemberModalVisible(false)}
        onSave={handleSaveMember}
        onDelete={handleDeleteMember}
        initialData={editingMember ? {
          id: editingMember.id,
          name: editingMember.name,
          role: editingMember.role,
          age: editingMember.age,
          color: editingMember.color,
          avatarUri: editingMember.avatarUri,
        } : undefined}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  profileCard: {
    alignItems: "center",
    padding: Spacing["2xl"],
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    marginBottom: Spacing["2xl"],
    gap: Spacing.sm,
    ...Shadows.md,
    position: "relative",
  },
  editButton: {
    position: "absolute",
    top: Spacing.md,
    right: Spacing.md,
    padding: Spacing.sm,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
  },
  colorBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    marginTop: Spacing.sm,
  },
  section: {
    marginBottom: Spacing["2xl"],
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    marginBottom: 0,
  },
  addMemberButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  familyGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: CARD_GAP,
  },
  miniCard: {
    width: (width - Spacing.lg * 2 - CARD_GAP * 3) / 4,
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    gap: Spacing.xs,
  },
  miniAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  settingsCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  settingsItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  settingsIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  familyCodeCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  familyCodeInfo: {
    gap: Spacing.xs,
  },
  changeFamilyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
});
