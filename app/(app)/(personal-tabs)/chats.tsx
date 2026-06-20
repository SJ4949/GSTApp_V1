import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import ChatsScreen from "../personal/screens/ChatsScreen";

export default function ChatsTab() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top"]}>
      <StatusBar style="dark" backgroundColor="#fff" />
      <ChatsScreen
        onNavigate={(screen: string) => {
          const routes: Record<string, string> = {
            "p2p-chat": "/(app)/personal/p2p-chat",
            "group-chat": "/(app)/personal/group-chat",
            "booking-chat": "/(app)/personal/booking-chat",
            "search-discover": "/(app)/personal/search-discover",
            "safety-actions": "/(app)/personal/safety-actions",
          };
          if (routes[screen]) router.push(routes[screen] as any);
        }}
      />
    </SafeAreaView>
  );
}
