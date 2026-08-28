import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useTheme } from "@/theme";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import NotificationsScreen from "../dashboard/screens/NotificationsScreen";

export default function NotificationsRoute() {
  const router = useRouter();
  const { t } = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#101A30" }} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <View style={{ flex: 1, backgroundColor: t.ground }}>
        <ScreenHeader
          title="Notifications"
          subtitle="Bookings, reviews & system alerts"
          onBack={() => router.back()}
        />
        <NotificationsScreen />
      </View>
    </SafeAreaView>
  );
}
