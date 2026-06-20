import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import AvailabilityScreen from "../dashboard/screens/AvailabilityScreen";
import { C } from "../dashboard/tokens";

export default function AvailabilityRoute() {
  const router = useRouter();
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: C.navy }}
      edges={["top", "bottom"]}
    >
      <StatusBar style="light" backgroundColor={C.navy} />
      <AvailabilityScreen onBack={() => router.back()} />
    </SafeAreaView>
  );
}
