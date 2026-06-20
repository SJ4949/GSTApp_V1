import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import PersonalHomeScreen from "../personal/screens/PersonalHomeScreen";

export default function HomeTab() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#1C2B3A" }} edges={["top"]}>
      <StatusBar style="light" backgroundColor="#1C2B3A" />
      <PersonalHomeScreen
        onNavigate={(screen: string) => {
          const routes: Record<string, string> = {
            mango: "/(app)/personal/mango-chat",
            notifications: "/(app)/personal/notifications",
            wishlist: "/(app)/personal/wishlist",
            itinerary: "/(app)/personal/itinerary",
            "group-photos": "/(app)/personal/group-photos",
            "mango-packing": "/(app)/personal/mango-packing",
            "ai-planner": "/(app)/personal/ai-planner",
            "search-discover": "/(app)/personal/search-discover",
            "create-group": "/(app)/personal/create-group",
            "place-detail": "/(app)/personal/place-detail",
            "business-profile": "/(app)/personal/business-profile",
            "booking-chat": "/(app)/personal/booking-chat",
            "group-discovery": "/(app)/personal/group-discovery",
            "group-chat": "/(app)/personal/group-chat",
          };
          const tabs: Record<string, string> = {
            plan: "/(app)/(personal-tabs)/plan",
            groups: "/(app)/(personal-tabs)/groups",
            chats: "/(app)/(personal-tabs)/chats",
            profile: "/(app)/(personal-tabs)/profile",
          };
          if (routes[screen]) router.push(routes[screen] as any);
          else if (tabs[screen]) router.navigate(tabs[screen] as any);
        }}
      />
    </SafeAreaView>
  );
}
