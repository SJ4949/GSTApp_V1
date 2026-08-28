import { useTheme } from "@/theme";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import ChatsScreen from "../personal/screens/ChatsScreen";

export default function ChatsTab() {
  // Opens on the sand ground, so the status bar follows the scheme rather
  // than always being light-on-dark.
  const { t, scheme } = useTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.ground }} edges={["top"]}>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} backgroundColor={t.ground} />
      <ChatsScreen
        onNavigate={(screen: string, params?: any) => {
          const routes: Record<string, string> = {
            "p2p-chat": "/(app)/personal/p2p-chat",
            "group-chat": "/(app)/personal/group-chat",
            "booking-chat": "/(app)/personal/booking-chat",
            "search-discover": "/(app)/personal/search-discover",
            "safety-actions": "/(app)/personal/safety-actions",
          };
          if (!routes[screen]) return;
          if (params) {
            router.push({ pathname: routes[screen] as any, params });
          } else {
            router.push(routes[screen] as any);
          }
        }}
      />
    </SafeAreaView>
  );
}
