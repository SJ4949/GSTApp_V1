import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useTheme } from "@/theme";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import DocumentsScreen from "../dashboard/screens/DocumentsScreen";

export default function DocumentsRoute() {
  const router = useRouter();
  const { t } = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#101A30" }} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <View style={{ flex: 1, backgroundColor: t.ground }}>
        <ScreenHeader
          title="Documents & Licences"
          subtitle="Upload & manage certifications"
          onBack={() => router.back()}
        />
        <DocumentsScreen />
      </View>
    </SafeAreaView>
  );
}
