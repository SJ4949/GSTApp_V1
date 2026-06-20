import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const FILTER_TABS = ["All", "Upcoming", "Completed", "Draft"];

const SAVED = [
  {
    id: "s1",
    emoji: "🏔️",
    heroBg: "#1a3a5c",
    dest: "Manali · 6 Days",
    status: "Upcoming",
    dates: "Jun 14–20",
    places: "18 places",
    budget: "₹32,500",
    statusColor: P.amberDark,
    statusBg: P.amberMid,
  },
  {
    id: "s2",
    emoji: "🌅",
    heroBg: P.coralDark,
    dest: "Goa · 4 Days",
    status: "Completed",
    dates: "May 10–14",
    places: "12 places",
    budget: "₹18,200",
    statusColor: P.green,
    statusBg: P.greenBg,
  },
  {
    id: "s3",
    emoji: "🕌",
    heroBg: P.lilacDark,
    dest: "Rajasthan · 7 Days",
    status: "Draft",
    dates: "Oct 2025",
    places: "9 places",
    budget: "",
    statusColor: P.amberDark,
    statusBg: P.amberMid,
  },
];

export default function SavedItinerariesScreen() {
  const [activeTab, setActiveTab] = useState(0);

  const filtered = SAVED.filter((it) => {
    if (activeTab === 0) return true;
    if (activeTab === 1) return it.status === "Upcoming";
    if (activeTab === 2) return it.status === "Completed";
    if (activeTab === 3) return it.status === "Draft";
    return true;
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={P.lilac} />

      {/* Header */}
      <View style={{ backgroundColor: P.lilac, paddingHorizontal: 16, paddingVertical: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>
              Saved Itineraries
            </Text>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.65)" }}>
              {filtered.length} of {SAVED.length} plans shown
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/(app)/personal/ai-planner")}
            style={{
              backgroundColor: "rgba(255,255,255,0.2)",
              borderRadius: 8,
              paddingHorizontal: 10,
              paddingVertical: 5,
            }}
          >
            <Text style={{ fontSize: 10, fontWeight: "700", color: "#fff" }}>🐒 New</Text>
          </TouchableOpacity>
        </View>

        {/* Filter tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 7 }}
        >
          {FILTER_TABS.map((tab, i) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(i)}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 5,
                borderRadius: 20,
                backgroundColor: i === activeTab ? "#fff" : "rgba(255,255,255,0.18)",
                borderWidth: 1,
                borderColor: i === activeTab ? "#fff" : "rgba(255,255,255,0.3)",
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: i === activeTab ? "700" : "400",
                  color: i === activeTab ? P.lilac : "rgba(255,255,255,0.85)",
                }}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: P.cream }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 14 }}
      >
        {/* Empty state */}
        {filtered.length === 0 ? (
          <View style={{ alignItems: "center", paddingTop: 56, paddingBottom: 32 }}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>🗺️</Text>
            <Text style={{ fontSize: 14, fontWeight: "700", color: P.navy, marginBottom: 4 }}>
              No {FILTER_TABS[activeTab]} itineraries
            </Text>
            <Text style={{ fontSize: 11, color: P.muted, marginBottom: 20, textAlign: "center" }}>
              You don't have any {FILTER_TABS[activeTab].toLowerCase()} plans yet.
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/(app)/personal/ai-planner")}
              style={{
                backgroundColor: P.lilac,
                borderRadius: 10,
                paddingHorizontal: 20,
                paddingVertical: 10,
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>🐒 Create New</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filtered.map((it) => (
            <View
              key={it.id}
              style={{
                backgroundColor: "#fff",
                borderWidth: 1.5,
                borderColor: P.border,
                borderRadius: 14,
                overflow: "hidden",
                marginBottom: 12,
              }}
            >
              {/* Hero */}
              <View
                style={{
                  height: 90,
                  backgroundColor: it.heroBg,
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                }}
              >
                <Text style={{ fontSize: 44 }}>{it.emoji}</Text>
                <View
                  style={{
                    position: "absolute",
                    bottom: 8,
                    left: 10,
                    right: 10,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "flex-end",
                  }}
                >
                  <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>
                    {it.dest}
                  </Text>
                  <View
                    style={{
                      backgroundColor: it.statusBg,
                      borderRadius: 20,
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                    }}
                  >
                    <Text style={{ fontSize: 9, color: it.statusColor, fontWeight: "700" }}>
                      {it.status}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Body */}
              <View style={{ padding: 11 }}>
                <View style={{ flexDirection: "row", gap: 12, marginBottom: 9 }}>
                  <Text style={{ fontSize: 10, color: P.muted }}>📅 {it.dates}</Text>
                  <Text style={{ fontSize: 10, color: P.muted }}>📍 {it.places}</Text>
                  {it.budget !== "" && (
                    <Text style={{ fontSize: 10, color: P.muted }}>💰 {it.budget}</Text>
                  )}
                </View>

                {/* Action buttons */}
                <View style={{ flexDirection: "row", gap: 6 }}>
                  <TouchableOpacity
                    onPress={() => router.push("/(app)/personal/itinerary")}
                    style={{
                      flex: 1,
                      backgroundColor: P.lilacBg,
                      borderRadius: 8,
                      padding: 8,
                      alignItems: "center",
                    }}
                  >
                    <Text style={{ fontSize: 10, fontWeight: "600", color: P.lilac }}>
                      {it.status === "Draft" ? "✏️ Edit" : "👁 View"}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{
                      flex: 1,
                      backgroundColor: P.coralBg,
                      borderRadius: 8,
                      padding: 8,
                      alignItems: "center",
                    }}
                  >
                    <Text style={{ fontSize: 10, fontWeight: "600", color: P.coral }}>
                      ↗ Share
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => router.push("/(app)/personal/map-view")}
                    style={{
                      flex: 1,
                      backgroundColor: P.blueBg,
                      borderRadius: 8,
                      padding: 8,
                      alignItems: "center",
                    }}
                  >
                    <Text style={{ fontSize: 10, fontWeight: "600", color: P.blue }}>
                      🗺️ Map
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{
                      width: 34,
                      backgroundColor: P.cream2,
                      borderRadius: 8,
                      padding: 8,
                      alignItems: "center",
                    }}
                  >
                    <Text style={{ fontSize: 10 }}>🗑</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
        )}

        <TouchableOpacity
          onPress={() => router.push("/(app)/personal/ai-planner")}
          style={{
            backgroundColor: P.lilac,
            borderRadius: 12,
            padding: 13,
            alignItems: "center",
            marginBottom: 20,
          }}
          activeOpacity={0.85}
        >
          <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>
            🐒 Create New Itinerary
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
