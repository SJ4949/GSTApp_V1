import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import ListingsScreen from "../dashboard/screens/ListingsScreen";
import { C } from "../dashboard/tokens";

export default function ListingsTab() {
  const router = useRouter();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.navy }} edges={["top"]}>
      <StatusBar />
      <ListingsScreen
        onAddListing={() => router.push("/(app)/biz/add-listing" as any)}
        onOpenAvailability={() => router.push("/(app)/biz/availability" as any)}
        onOpenPhotos={() => router.push("/(app)/biz/photos" as any)}
      />
    </SafeAreaView>
  );
}
