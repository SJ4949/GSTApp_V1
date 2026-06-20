import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import GroupsScreen from "../personal/screens/GroupsScreen";

export default function GroupsTab() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#7C6FFF" }} edges={["top"]}>
      <StatusBar style="light" backgroundColor="#7C6FFF" />
      <GroupsScreen
        onNavigate={(screen: string, params?: Record<string, string>) => {
          const routes: Record<string, string> = {
            "group-chat": "/(app)/personal/group-chat",
            "create-group": "/(app)/personal/create-group",
            "group-discovery": "/(app)/personal/group-discovery",
            "search-discover": "/(app)/personal/search-discover",
          };
          if (routes[screen]) router.push(routes[screen] as any);
        }}
      />
    </SafeAreaView>
  );
}
