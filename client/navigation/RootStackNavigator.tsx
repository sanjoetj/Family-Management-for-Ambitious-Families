import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import MainTabNavigator from "@/navigation/MainTabNavigator";
import FamilySelectionScreen from "@/screens/FamilySelectionScreen";
import GoalDetailScreen from "@/screens/GoalDetailScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type RootStackParamList = {
  FamilySelection: undefined;
  Main: undefined;
  GoalDetail: { goalId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions} initialRouteName="FamilySelection">
      <Stack.Screen
        name="FamilySelection"
        component={FamilySelectionScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="GoalDetail"
        component={GoalDetailScreen}
        options={{
          presentation: "modal",
          headerTitle: "Goal Details",
        }}
      />
    </Stack.Navigator>
  );
}
