import React from "react";
import { StyleSheet, View, FlatList, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Image } from "expo-image";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { FamilyMemberCard } from "@/components/FamilyMemberCard";
import { useTheme } from "@/hooks/useTheme";
import { useFamily } from "@/context/FamilyContext";
import { Spacing } from "@/constants/theme";
import { FamilyMember } from "@/constants/familyData";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width } = Dimensions.get("window");
const CARD_GAP = Spacing.lg;
const CARD_WIDTH = (width - Spacing.lg * 2 - CARD_GAP) / 2;

interface Props {
  navigation: NativeStackNavigationProp<RootStackParamList, "FamilySelection">;
}

export default function FamilySelectionScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { allMembers, setCurrentMemberId } = useFamily();

  const handleSelectMember = (member: FamilyMember) => {
    setCurrentMemberId(member.id);
    navigation.replace("Main");
  };

  const renderMember = ({ item, index }: { item: FamilyMember; index: number }) => (
    <Animated.View
      entering={FadeInDown.delay(150 + index * 100).springify()}
      style={[styles.cardContainer, { width: CARD_WIDTH }]}
    >
      <FamilyMemberCard member={item} onPress={() => handleSelectMember(item)} size="large" />
    </Animated.View>
  );

  return (
    <ThemedView style={styles.container}>
      <View
        style={[
          styles.header,
          { paddingTop: insets.top + Spacing["2xl"] },
        ]}
      >
        <Animated.View entering={FadeInUp.delay(50).springify()} style={styles.logoContainer}>
          <Image
            source={require("../../assets/images/icon.png")}
            style={styles.logo}
            contentFit="contain"
          />
        </Animated.View>
        <Animated.View entering={FadeInUp.delay(100).springify()}>
          <ThemedText type="h1" style={[styles.title, { color: theme.text }]}>
            Who's here?
          </ThemedText>
        </Animated.View>
        <Animated.View entering={FadeInUp.delay(150).springify()}>
          <ThemedText type="body" style={[styles.subtitle, { color: theme.textSecondary }]}>
            Select your profile to view your dashboard
          </ThemedText>
        </Animated.View>
      </View>

      <FlatList
        data={allMembers}
        renderItem={renderMember}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={[
          styles.grid,
          { paddingBottom: insets.bottom + Spacing["2xl"] },
        ]}
        columnWrapperStyle={styles.row}
        scrollEnabled={false}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing["3xl"],
    alignItems: "center",
  },
  logoContainer: {
    marginBottom: Spacing.xl,
  },
  logo: {
    width: 80,
    height: 80,
  },
  title: {
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  subtitle: {
    textAlign: "center",
  },
  grid: {
    paddingHorizontal: Spacing.lg,
  },
  row: {
    gap: CARD_GAP,
    marginBottom: CARD_GAP,
  },
  cardContainer: {
    flex: 1,
  },
});
