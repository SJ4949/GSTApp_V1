import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import ProfileScreen from "../dashboard/screens/ProfileScreen";
import { C } from "../dashboard/tokens";

export default function ProfileTab() {
  const router = useRouter();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.navy }} edges={["top"]}>
      <StatusBar style="light" backgroundColor="#fff" />
      <ProfileScreen
        onNavigate={(screen: string) => {
          const routes: Record<string, string> = {
            // new sub-screens
            "profile-edit": "/(app)/biz/profile-edit",
            "contact-details": "/(app)/biz/contact-details",
            "areas-operation": "/(app)/biz/areas-operation",
            "social-links": "/(app)/biz/social-links",
            "payment-details": "/(app)/biz/payment-details",
            "notification-prefs": "/(app)/biz/notification-prefs",
            "language-currency": "/(app)/biz/language-currency",
            "account-security": "/(app)/biz/account-security",
            "ai-reply-settings": "/(app)/biz/ai-reply-settings",
            // existing
            documents: "/(app)/biz/documents",
            notifications: "/(app)/biz/notifications",
            templates: "/(app)/biz/templates",
            plan: "/(app)/biz/plan",
          };
          if (routes[screen]) router.push(routes[screen] as any);
        }}
      />
    </SafeAreaView>
  );
}
