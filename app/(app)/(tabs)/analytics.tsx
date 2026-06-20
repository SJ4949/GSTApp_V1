import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import AnalyticsScreen from "../dashboard/screens/AnalyticsScreen";
import { C } from "../dashboard/tokens";

export default function AnalyticsTab() {
  const router = useRouter();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.navy }} edges={["top"]}>
      <StatusBar backgroundColor="#fff" />
      <AnalyticsScreen
        onTabChange={(tab: string) => {
          if (tab === "reviews") router.push("/(app)/biz/reviews" as any);
        }}
      />
    </SafeAreaView>
  );
}
