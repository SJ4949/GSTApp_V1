import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import HomeScreen from "../dashboard/screens/HomeScreen";
import { C } from "../dashboard/tokens";

const C_AMBER = "#E8A04A";

export default function HomeTab() {
  const router = useRouter();

  function handleTabChange(tab: string) {
    // Secondary screens pushed onto the Stack
    const push: Record<string, string> = {
      notifications: "/(app)/biz/notifications",
      add: "/(app)/biz/add-listing",
      reviews: "/(app)/biz/reviews",
      documents: "/(app)/biz/documents",
      bookings: "/(app)/biz/bookings",
      availability: "/(app)/biz/availability",
      plan: "/(app)/biz/plan",
      photos: "/(app)/biz/photos",
      templates: "/(app)/biz/templates",
    };
    // Tab switches (navigate within Tabs)
    const tabs: Record<string, string> = {
      listings: "/(app)/(tabs)/listings",
      messages: "/(app)/(tabs)/messages",
      analytics: "/(app)/(tabs)/analytics",
      profile: "/(app)/(tabs)/profile",
      home: "/(app)/(tabs)/home",
    };
    if (push[tab]) return router.push(push[tab] as any);
    if (tabs[tab]) return router.navigate(tabs[tab] as any);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.navy }} edges={["top"]}>
      <StatusBar style="light" animated={true} />
      <HomeScreen onTabChange={handleTabChange} />
    </SafeAreaView>
  );
}
