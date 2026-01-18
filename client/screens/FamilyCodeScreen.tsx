import React, { useState } from "react";
import { StyleSheet, View, TextInput, Pressable, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, FamilyColors } from "@/constants/theme";
import { useFamilyCode } from "@/context/FamilyCodeContext";
import { getApiUrl } from "@/lib/query-client";

export function FamilyCodeScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { setFamilyCode } = useFamilyCode();
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleJoinFamily = async () => {
    if (!code.trim()) {
      setError("Please enter a family code");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch(new URL("/api/families/join", getApiUrl()).toString(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code: code.trim().toUpperCase() }),
      });

      if (!response.ok) {
        throw new Error("Failed to join family");
      }

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await setFamilyCode(code.trim().toUpperCase());
    } catch (err) {
      setError("Something went wrong. Please try again.");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsLoading(false);
    }
  };

  const accentColor = "#7A6F9B";
  
  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top + Spacing["2xl"] }]}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <View style={[styles.iconCircle, { backgroundColor: accentColor + "20" }]}>
            <Feather name="users" size={48} color={accentColor} />
          </View>
        </View>

        <ThemedText type="h2" style={[styles.title, { color: theme.text }]}>
          Welcome to Family Dashboard
        </ThemedText>

        <ThemedText type="body" style={[styles.subtitle, { color: theme.textSecondary }]}>
          Enter your family code to get started. If you don't have one, create a new code for your family.
        </ThemedText>

        <View style={styles.inputContainer}>
          <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
            Family Code
          </ThemedText>
          <TextInput
            value={code}
            onChangeText={(text) => {
              setCode(text.toUpperCase());
              setError("");
            }}
            placeholder="e.g., SMITH2024"
            placeholderTextColor={theme.textSecondary}
            autoCapitalize="characters"
            autoCorrect={false}
            style={[
              styles.input,
              {
                backgroundColor: theme.backgroundDefault,
                borderColor: error ? theme.error : theme.border,
                color: theme.text,
              },
            ]}
            testID="family-code-input"
          />
          {error ? (
            <ThemedText type="small" style={{ color: theme.error, marginTop: Spacing.xs }}>
              {error}
            </ThemedText>
          ) : null}
        </View>

        <Pressable
          onPress={handleJoinFamily}
          disabled={isLoading || !code.trim()}
          style={[
            styles.button,
            {
              backgroundColor: code.trim() ? accentColor : theme.border,
              opacity: isLoading ? 0.7 : 1,
            },
          ]}
          testID="join-family-button"
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Feather name="arrow-right" size={20} color="#FFFFFF" />
              <ThemedText type="body" style={{ color: "#FFFFFF", fontWeight: "600" }}>
                Join or Create Family
              </ThemedText>
            </>
          )}
        </Pressable>

        <ThemedText type="small" style={[styles.hint, { color: theme.textSecondary }]}>
          Share your family code with other family members so they can join the same dashboard.
        </ThemedText>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    justifyContent: "center",
  },
  iconContainer: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    textAlign: "center",
    marginBottom: Spacing.md,
  },
  subtitle: {
    textAlign: "center",
    marginBottom: Spacing["2xl"],
    lineHeight: 22,
  },
  inputContainer: {
    marginBottom: Spacing.lg,
  },
  input: {
    height: 56,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: 2,
    textAlign: "center",
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    height: 56,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.lg,
  },
  hint: {
    textAlign: "center",
    lineHeight: 20,
  },
});
