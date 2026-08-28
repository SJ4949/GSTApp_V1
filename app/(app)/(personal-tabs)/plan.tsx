import { useTheme } from "@/theme";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import PlanScreen from "../personal/screens/PlanScreen";

export default function PlanTab() {
  // Opens on the sand ground, so the status bar follows the scheme rather
  // than always being light-on-dark.
  const { t, scheme } = useTheme();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.ground }} edges={["top"]}>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} backgroundColor={t.ground} />
      <PlanScreen
        onNavigate={(screen: string) => {
          const routes: Record<string, string> = {
            "ai-planner": "/(app)/personal/ai-planner",
            "saved-itineraries": "/(app)/personal/saved-itineraries",
            itinerary: "/(app)/personal/itinerary",
            "map-view": "/(app)/personal/map-view",
            "place-detail": "/(app)/personal/place-detail",
          };
          if (routes[screen]) router.push(routes[screen] as any);
        }}
      />
    </SafeAreaView>
  );
}
