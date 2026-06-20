import { useRouter } from "expo-router";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import BookingsScreen from "../dashboard/screens/BookingsScreen";
import { C } from "../dashboard/tokens";

export default function BookingsRoute() {
  const router = useRouter();
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: C.navy }}
      edges={["top", "bottom"]}
    >
      <BookingsScreen onBack={() => router.back()} />
    </SafeAreaView>
  );
}
