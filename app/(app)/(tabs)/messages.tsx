import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import MessagesScreen from "../dashboard/screens/MessagesScreen";
import { C } from "../dashboard/tokens";

export default function MessagesTab() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.navy }} edges={["top"]}>
      <StatusBar style="light" backgroundColor="#fff" />
      <MessagesScreen />
    </SafeAreaView>
  );
}
