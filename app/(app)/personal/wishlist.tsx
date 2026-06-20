import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const WISHLIST_DEST = [
  {
    id: "w1",
    emoji: "🌊",
    heroBg: "#1a6080",
    name: "Andaman Islands",
    sub: "5 days est. · ₹28,000",
    saves: 1240,
  },
  {
    id: "w2",
    emoji: "🕌",
    heroBg: P.lilacDark,
    name: "Rajasthan Heritage",
    sub: "7 days est. · ₹22,000",
    saves: 980,
  },
  {
    id: "w3",
    emoji: "🌿",
    heroBg: "#1B5E20",
    name: "Coorg, Karnataka",
    sub: "3 days est. · ₹12,000",
    saves: 560,
  },
];
const WISHLIST_BIZ = [
  {
    id: "b1",
    emoji: "🏡",
    heroBg: P.amberMid,
    name: "Snow Peak Lodge",
    sub: "Hotel · Manali · ★ 4.8",
    saved: true,
  },
  {
    id: "b2",
    emoji: "🏕️",
    heroBg: P.greenBg,
    name: "Himalayan Ventures",
    sub: "Trek · Manali · ★ 4.9",
    saved: true,
  },
];

const SEASON_ALERTS = [
  {
    id: "sa1",
    emoji: "🌊",
    heroBg: "#1a6080",
    name: "Andaman Islands",
    alertType: "Price Drop",
    alertColor: "#2e7d32",
    alertBg: "#e8f5e9",
    detail: "₹28,000 → ₹21,500 · Save ₹6,500",
    tag: "Oct–Feb season opens",
    isNew: true,
  },
  {
    id: "sa2",
    emoji: "🏔️",
    heroBg: "#37474f",
    name: "Spiti Valley",
    alertType: "Season Alert",
    alertColor: "#e65100",
    alertBg: "#fff3e0",
    detail: "Road opens June 15 · Limited slots",
    tag: "GC2 group deal available",
    isNew: true,
  },
  {
    id: "sa3",
    emoji: "🌿",
    heroBg: "#1B5E20",
    name: "Coorg, Karnataka",
    alertType: "Price Drop",
    alertColor: "#2e7d32",
    alertBg: "#e8f5e9",
    detail: "₹12,000 → ₹9,200 · Monsoon special",
    tag: "3 days · Best time now",
    isNew: false,
  },
  {
    id: "sa4",
    emoji: "🕌",
    heroBg: P.lilacDark,
    name: "Rajasthan Heritage",
    alertType: "GC2 Group Deal",
    alertColor: "#6a1b9a",
    alertBg: "#f3e5f5",
    detail: "Group of 6+ gets 18% off",
    tag: "Expires in 4 days",
    isNew: false,
  },
];

export default function WishlistScreen() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={P.navy} />
      <View
        style={{
          backgroundColor: P.navy,
          paddingHorizontal: 16,
          paddingVertical: 12,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            marginBottom: 10,
          }}
        >
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
          </TouchableOpacity>
          <Text
            style={{ fontSize: 14, fontWeight: "700", color: "#fff", flex: 1 }}
          >
            ❤️ Wishlist
          </Text>
        </View>
        <View style={{ flexDirection: "row", gap: 8 }}>
          {["Destinations", "Saved Businesses", "Season Alerts"].map((tab, i) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(i)}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 6,
                borderRadius: 20,
                backgroundColor:
                  i === activeTab ? "#fff" : "rgba(255,255,255,0.12)",
                flexDirection: "row",
                alignItems: "center",
                gap: 5,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: i === activeTab ? "700" : "400",
                  color: i === activeTab ? P.navy : "rgba(255,255,255,0.75)",
                }}
              >
                {tab}
              </Text>
              {i === 2 && (
                <View
                  style={{
                    backgroundColor: P.coral,
                    borderRadius: 6,
                    paddingHorizontal: 5,
                    paddingVertical: 1,
                  }}
                >
                  <Text style={{ fontSize: 8, fontWeight: "800", color: "#fff" }}>
                    NEW
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: P.cream }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 14 }}
      >
        {activeTab === 0
          ? WISHLIST_DEST.map((dest) => (
              <TouchableOpacity
                key={dest.id}
                onPress={() => router.push("/(app)/personal/ai-planner")}
                style={{
                  backgroundColor: "#fff",
                  borderWidth: 1.5,
                  borderColor: P.border,
                  borderRadius: 14,
                  overflow: "hidden",
                  marginBottom: 12,
                }}
                activeOpacity={0.85}
              >
                <View
                  style={{
                    height: 100,
                    backgroundColor: dest.heroBg,
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                  }}
                >
                  <Text style={{ fontSize: 50 }}>{dest.emoji}</Text>
                  <View
                    style={{
                      position: "absolute",
                      top: 10,
                      right: 10,
                      backgroundColor: "rgba(0,0,0,0.4)",
                      borderRadius: 20,
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                    }}
                  >
                    <Text style={{ fontSize: 10, color: "#fff" }}>
                      ❤️ {dest.saves.toLocaleString()}
                    </Text>
                  </View>
                </View>
                <View
                  style={{
                    padding: 11,
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{ fontSize: 12, fontWeight: "700", color: P.navy }}
                    >
                      {dest.name}
                    </Text>
                    <Text
                      style={{ fontSize: 10, color: P.muted, marginTop: 1 }}
                    >
                      {dest.sub}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => router.push("/(app)/personal/ai-planner")}
                    style={{
                      backgroundColor: P.coral,
                      borderRadius: 8,
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                    }}
                  >
                    <Text
                      style={{ fontSize: 10, fontWeight: "700", color: "#fff" }}
                    >
                      Plan trip →
                    </Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))
          : activeTab === 2
          ? SEASON_ALERTS.map((alert) => (
              <TouchableOpacity
                key={alert.id}
                style={{
                  backgroundColor: "#fff",
                  borderWidth: 1.5,
                  borderColor: P.border,
                  borderRadius: 14,
                  overflow: "hidden",
                  marginBottom: 12,
                }}
                activeOpacity={0.85}
              >
                <View
                  style={{
                    height: 72,
                    backgroundColor: alert.heroBg,
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                  }}
                >
                  <Text style={{ fontSize: 36 }}>{alert.emoji}</Text>
                  {alert.isNew && (
                    <View
                      style={{
                        position: "absolute",
                        top: 8,
                        left: 8,
                        backgroundColor: P.coral,
                        borderRadius: 6,
                        paddingHorizontal: 6,
                        paddingVertical: 2,
                      }}
                    >
                      <Text style={{ fontSize: 8, fontWeight: "800", color: "#fff" }}>
                        NEW
                      </Text>
                    </View>
                  )}
                  <View
                    style={{
                      position: "absolute",
                      top: 8,
                      right: 8,
                      backgroundColor: alert.alertBg,
                      borderRadius: 8,
                      paddingHorizontal: 7,
                      paddingVertical: 3,
                    }}
                  >
                    <Text style={{ fontSize: 9, fontWeight: "700", color: alert.alertColor }}>
                      {alert.alertType === "Price Drop" ? "📉 " : alert.alertType === "GC2 Group Deal" ? "👥 " : "🌿 "}
                      {alert.alertType}
                    </Text>
                  </View>
                </View>
                <View style={{ padding: 11 }}>
                  <Text style={{ fontSize: 12, fontWeight: "700", color: P.navy }}>
                    {alert.name}
                  </Text>
                  <Text style={{ fontSize: 11, color: alert.alertColor, fontWeight: "600", marginTop: 2 }}>
                    {alert.detail}
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginTop: 8,
                    }}
                  >
                    <View
                      style={{
                        backgroundColor: alert.alertBg,
                        borderRadius: 6,
                        paddingHorizontal: 7,
                        paddingVertical: 3,
                      }}
                    >
                      <Text style={{ fontSize: 9, color: alert.alertColor, fontWeight: "600" }}>
                        {alert.tag}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => router.push("/(app)/personal/ai-planner")}
                      style={{
                        backgroundColor: P.coral,
                        borderRadius: 8,
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                      }}
                    >
                      <Text style={{ fontSize: 10, fontWeight: "700", color: "#fff" }}>
                        Plan now →
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          : WISHLIST_BIZ.map((biz) => (
              <TouchableOpacity
                key={biz.id}
                onPress={() => router.push("/(app)/personal/business-profile")}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "#fff",
                  borderWidth: 1.5,
                  borderColor: P.border,
                  borderRadius: 12,
                  padding: 11,
                  gap: 10,
                  marginBottom: 10,
                }}
                activeOpacity={0.85}
              >
                <View
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    backgroundColor: biz.heroBg,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ fontSize: 24 }}>{biz.emoji}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ fontSize: 12, fontWeight: "700", color: P.navy }}
                  >
                    {biz.name}
                  </Text>
                  <Text style={{ fontSize: 10, color: P.muted }}>
                    {biz.sub}
                  </Text>
                </View>
                <TouchableOpacity
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 17,
                    backgroundColor: biz.saved ? P.redBg : P.cream2,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ fontSize: 16 }}>
                    {biz.saved ? "❤️" : "🤍"}
                  </Text>
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
      </ScrollView>
    </SafeAreaView>
  );
}
