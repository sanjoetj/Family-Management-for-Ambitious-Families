import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { View, StyleSheet } from "react-native";
import { Image } from "expo-image";

import DashboardScreen from "@/screens/DashboardScreen";
import { ThemedText } from "@/components/ThemedText";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { useFamily } from "@/context/FamilyContext";
import { Spacing } from "@/constants/theme";

export type DashboardStackParamList = {
  Dashboard: undefined;
};

const Stack = createNativeStackNavigator<DashboardStackParamList>();

function DashboardHeaderTitle() {
  const { currentMember } = useFamily();

  if (!currentMember) {
    return <ThemedText style={styles.title}>Dashboard</ThemedText>;
  }

  return (
    <View style={styles.container}>
      <Image
        source={currentMember.avatar}
        style={[styles.avatar, { borderColor: currentMember.color }]}
        contentFit="cover"
      />
      <ThemedText style={styles.title}>{currentMember.name}</ThemedText>
    </View>
  );
}

export default function DashboardStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          headerTitle: () => <DashboardHeaderTitle />,
        }}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: Spacing.sm,
    borderWidth: 2,
  },
  title: {
    fontSize: 17,
    fontWeight: "600",
  },
});
