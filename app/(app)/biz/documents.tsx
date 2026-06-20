import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import DocumentsScreen from "../dashboard/screens/DocumentsScreen";
import { C } from "../dashboard/tokens";

const C_NAVY = "#1C2B3A";

export default function DocumentsRoute() {
  const router = useRouter();
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: C.navy }}
      edges={["top", "bottom"]}
    >
      <StatusBar style="light" animated={true} />
      <View
        style={{
          backgroundColor: C.navy,
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: 18,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              width: 30,
              height: 30,
              borderRadius: 15,
              backgroundColor: "rgba(255,255,255,0.12)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 16, color: "#fff" }}>←</Text>
          </TouchableOpacity>
          <View>
            <Text style={{ fontSize: 17, fontWeight: "700", color: "#fff" }}>
              Documents &amp; Licences
            </Text>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>
              Upload & manage certifications
            </Text>
          </View>
        </View>
      </View>
      <DocumentsScreen />
    </SafeAreaView>
  );
}
