import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import PhotosScreen from "../dashboard/screens/PhotosScreen";
import { C } from "../dashboard/tokens";

export default function PhotosRoute() {
  const router = useRouter();
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: C.navy }}
      edges={["top", "bottom"]}
    >
      <StatusBar style="light" backgroundColor={C.navy} />
      <PhotosScreen onBack={() => router.back()} />
    </SafeAreaView>
  );
}
