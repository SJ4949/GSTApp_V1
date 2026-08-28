import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import ReviewsScreen from "../dashboard/screens/ReviewsScreen";

export default function ReviewsRoute() {
  const router = useRouter();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#101A30" }} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <ReviewsScreen />
    </SafeAreaView>
  );
}
