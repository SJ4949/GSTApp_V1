import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import PlanScreen from "../personal/screens/PlanScreen";

export default function PlanTab() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#7C6FFF" }} edges={["top"]}>
      <StatusBar style="light" backgroundColor="#7C6FFF" />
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
