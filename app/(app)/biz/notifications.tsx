import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import NotificationsScreen from "../dashboard/screens/NotificationsScreen";
import { C } from "../dashboard/tokens";

const C_NAVY = "#1C2B3A";

export default function NotificationsRoute() {
  const router = useRouter();
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: C.navy }}
      edges={["top", "bottom"]}
    >
      <StatusBar style="light" />
      {/* Back header */}
      <View
        style={{
          backgroundColor: C_NAVY,
          paddingHorizontal: 16,
          paddingVertical: 12,
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
        }}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: "rgba(255,255,255,0.15)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 18, color: "#fff" }}>←</Text>
        </TouchableOpacity>
        <Text style={{ fontSize: 16, fontWeight: "700", color: "#fff" }}>
          Notifications
        </Text>
      </View>
      <NotificationsScreen />
    </SafeAreaView>
  );
}
