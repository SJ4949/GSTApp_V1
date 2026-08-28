import { useTheme } from "@/theme";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import GroupsScreen from "../personal/screens/GroupsScreen";

export default function GroupsTab() {
  // This screen opens on the sand ground rather than a colour band, so the
  // status bar has to follow the scheme instead of always being light-on-dark.
  const { t, scheme } = useTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.ground }} edges={["top"]}>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} backgroundColor={t.ground} />
      <GroupsScreen
        onNavigate={(screen: string, params?: Record<string, string>) => {
          const routes: Record<string, string> = {
            "group-chat": "/(app)/personal/group-chat",
            "create-group": "/(app)/personal/create-group",
            "group-discovery": "/(app)/personal/group-discovery",
            "search-discover": "/(app)/personal/search-discover",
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
