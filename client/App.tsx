import React, { useEffect } from "react";
import { StyleSheet, ActivityIndicator, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import {
  useFonts,
  Nunito_400Regular,
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
} from "@expo-google-fonts/nunito";

import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";
import { scheduleDailyCheckIn, requestNotificationPermissions, rescheduleAllEventNotifications, sendInstantNotification } from "@/lib/notifications";
import { apiRequest } from "@/lib/query-client";

import RootStackNavigator from "@/navigation/RootStackNavigator";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { FamilyProvider } from "@/context/FamilyContext";
import { ThemeProvider, useThemeMode } from "@/context/ThemeContext";
import { FamilyCodeProvider, useFamilyCode } from "@/context/FamilyCodeContext";
import { FamilyCodeScreen } from "@/screens/FamilyCodeScreen";

SplashScreen.preventAutoHideAsync();

function AppContent() {
  const { isDark } = useThemeMode();
  const { familyCode, isLoading } = useFamilyCode();

  useEffect(() => {
    if (familyCode) {
      const setupNotifications = async () => {
        const granted = await requestNotificationPermissions();
        console.log("[App] Notification permission granted:", granted);
        if (granted) {
          await scheduleDailyCheckIn();
          
          try {
            const [eventsRes, membersRes] = await Promise.all([
              apiRequest("GET", "/api/schedule/family/all"),
              apiRequest("GET", "/api/family-members"),
            ]);
            const events = await eventsRes.json();
            const members = await membersRes.json();
            console.log("[App] Rescheduling notifications for", events.length, "events");
            await rescheduleAllEventNotifications(events, members, "");
          } catch (e) {
            console.error("[App] Failed to reschedule notifications:", e);
          }
        }
      };
      setupNotifications();
    }
  }, [familyCode]);
  
  if (isLoading) {
    return (
      <View style={[styles.loading, { backgroundColor: isDark ? "#1A1815" : "#FFFBF5" }]}>
        <ActivityIndicator size="large" color="#7A6F9B" />
      </View>
    );
  }
  
  if (!familyCode) {
    return (
      <>
        <FamilyCodeScreen />
        <StatusBar style={isDark ? "light" : "dark"} />
      </>
    );
  }
  
  return (
    <>
      <NavigationContainer>
        <FamilyProvider>
          <RootStackNavigator />
        </FamilyProvider>
      </NavigationContainer>
      <StatusBar style={isDark ? "light" : "dark"} />
    </>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Nunito_400Regular,
    Nunito_500Medium,
    Nunito_600SemiBold,
    Nunito_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <SafeAreaProvider>
          <GestureHandlerRootView style={styles.root}>
            <KeyboardProvider>
              <ThemeProvider>
                <FamilyCodeProvider>
                  <AppContent />
                </FamilyCodeProvider>
              </ThemeProvider>
            </KeyboardProvider>
          </GestureHandlerRootView>
        </SafeAreaProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
