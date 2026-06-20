import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import TemplatesScreen from "../dashboard/screens/TemplatesScreen";

export default function TemplatesRoute() {
  const router = useRouter();
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: "#fff" }}
      edges={["top", "bottom"]}
    >
      <StatusBar style="dark" />
      <TemplatesScreen onBack={() => router.back()} />
    </SafeAreaView>
  );
}
