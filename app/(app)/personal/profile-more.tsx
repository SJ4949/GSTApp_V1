import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const MENU = [
  { icon: "🐒", label: "Mango AI Builds", sub: "2 of 3 used this month", screen: "premium", color: P.amberDark },
  { icon: "🗺", label: "Saved Itineraries", sub: "4 plans", screen: "saved-itineraries", color: P.lilac },
  { icon: "✍️", label: "Travel Diary", sub: "3 entries", screen: "travel-diary", color: P.navy },
  { icon: "⭐", label: "Reviews & Ratings", sub: "Leave a review", screen: "post-trip-review", color: P.amber },
  { icon: "🌟", label: "Premium Plans", sub: "Unlock more features", screen: "premium", color: P.coral },
  { icon: "🎁", label: "Refer a Friend", sub: "Earn GST Credits", screen: "refer-friend", color: P.green },
  { icon: "🔄", label: "Switch to Business", sub: "Manage your listings", screen: "account-switch", color: P.navy },
];

const ROUTES: Record<string, string> = {
  "post-trip-review": "/(app)/personal/post-trip-review",
  premium: "/(app)/personal/premium",
  "travel-diary": "/(app)/personal/travel-diary",
  "refer-friend": "/(app)/personal/refer-friend",
  "account-switch": "/(app)/personal/account-switch",
  "saved-itineraries": "/(app)/personal/saved-itineraries",
};

export default function ProfileMoreScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: P.cream }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={P.navy} />

      {/* Header */}
      <View style={{ backgroundColor: P.navy, paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 10 }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
        </TouchableOpacity>
        <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff", flex: 1 }}>More</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
        {/* AI Builds usage card */}
        <View style={{ backgroundColor: P.navy, borderRadius: 14, padding: 14, marginBottom: 16 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>🐒 AI Itinerary Usage</Text>
            <View style={{ backgroundColor: P.amberBg ?? "#fff8e1", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }}>
              <Text style={{ fontSize: 9, fontWeight: "700", color: P.amberDark }}>Free Plan</Text>
            </View>
          </View>
          <View style={{ height: 8, backgroundColor: "rgba(255,255,255,0.12)", borderRadius: 4, marginBottom: 6, overflow: "hidden" }}>
            <View style={{ width: "66%", height: "100%", backgroundColor: P.amber, borderRadius: 4 }} />
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.6)" }}>2 of 3 builds used this month</Text>
            <TouchableOpacity
              onPress={() => router.push("/(app)/personal/premium" as any)}
              style={{ backgroundColor: P.coral, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 }}
            >
              <Text style={{ fontSize: 10, fontWeight: "700", color: "#fff" }}>Upgrade →</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Menu list */}
        <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: P.border, borderRadius: 16, overflow: "hidden" }}>
          {MENU.map((item, index) => (
            <TouchableOpacity
              key={item.label}
              onPress={() => { if (ROUTES[item.screen]) router.push(ROUTES[item.screen] as any); }}
              style={{ flexDirection: "row", alignItems: "center", padding: 14, borderBottomWidth: index < MENU.length - 1 ? 1 : 0, borderBottomColor: P.cream2, gap: 12 }}
            >
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: P.cream2, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: 20 }}>{item.icon}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: "600", color: P.text }}>{item.label}</Text>
                <Text style={{ fontSize: 10, color: P.muted, marginTop: 1 }}>{item.sub}</Text>
              </View>
              <Text style={{ fontSize: 18, color: P.muted }}>›</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
