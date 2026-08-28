import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import AvailabilityScreen from "../dashboard/screens/AvailabilityScreen";

export default function AvailabilityRoute() {
  const router = useRouter();
  const { listingId, listingTitle } = useLocalSearchParams<{ listingId?: string; listingTitle?: string }>();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#101A30" }} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <AvailabilityScreen
        onBack={() => router.back()}
        listingId={listingId}
        listingTitle={listingTitle}
      />
    </SafeAreaView>
  );
}
