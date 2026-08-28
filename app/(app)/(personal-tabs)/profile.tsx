import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import PersonalProfileScreen from "../personal/screens/PersonalProfileScreen";

export default function ProfileTab() {

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#16241E" }} edges={["top"]}>
      {/* the cover photo bleeds to the top edge, so keep the bar light */}
      <StatusBar style="light" backgroundColor="#16241E" />
      <PersonalProfileScreen
        onNavigate={(screen: string, params?: any) => {
          const routes: Record<string, string> = {
            "post-trip-review": "/(app)/personal/post-trip-review",
            premium: "/(app)/personal/premium",
            "travel-diary": "/(app)/personal/travel-diary",
            "refer-friend": "/(app)/personal/refer-friend",
            "account-switch": "/(app)/personal/account-switch",
            "saved-itineraries": "/(app)/personal/saved-itineraries",
            itinerary: "/(app)/personal/itinerary",
            "map-view": "/(app)/personal/map-view",
          };
          if (routes[screen]) {
            if (params) router.push({ pathname: routes[screen] as any, params });
            else router.push(routes[screen] as any);
          }
        }}
        onOpenMore={() => router.push("/(app)/personal/profile-more" as any)}
        onViewAllPhotos={() => router.push("/(app)/personal/my-photos" as any)}
        onOpenCollection={(id: string) =>
          router.push({ pathname: "/(app)/personal/collection-detail" as any, params: { id } })
        }
      />
    </SafeAreaView>
  );
}
