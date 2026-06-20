import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Alert, ScrollView, Share, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const DAYS = ["Day 1", "Day 2", "Day 3", "Day 4", "Day 5", "Day 6"];

const STOPS_BY_DAY: Record<number, { id: string; num: number; numBg: string; emoji: string; name: string; time: string; dur: string; travel: string | null; coord: { top: string; left: string } }[]> = {
  0: [
    { id: "s1", num: 1, numBg: P.coral, emoji: "🏡", name: "Snow Peak Lodge (Check-in)", time: "🕐 2:00 PM", dur: "Stay 1h", travel: "🚗 Drive 12 min · 4.2 km", coord: { top: "28%", left: "12%" } },
    { id: "s2", num: 2, numBg: P.amber, emoji: "🛕", name: "Hadimba Devi Temple", time: "🕐 3:30 PM", dur: "Stay 1.5h", travel: "🚶 Walk 8 min", coord: { top: "28%", left: "38%" } },
    { id: "s3", num: 3, numBg: P.lilac, emoji: "🌲", name: "Van Vihar National Park", time: "🕐 5:00 PM", dur: "Stay 1h", travel: "🚗 Drive 5 min · 1.8 km", coord: { top: "28%", left: "63%" } },
    { id: "s4", num: 4, numBg: P.green, emoji: "🍜", name: "Johnson's Café (Dinner)", time: "🕐 7:30 PM", dur: "Stay 1.5h", travel: null, coord: { top: "28%", left: "83%" } },
  ],
  1: [
    { id: "s5", num: 1, numBg: P.coral, emoji: "🏔️", name: "Solang Valley", time: "🕐 8:00 AM", dur: "Stay 3h", travel: "🚗 Drive 40 min · 14 km", coord: { top: "28%", left: "20%" } },
    { id: "s6", num: 2, numBg: P.lilac, emoji: "🪂", name: "Paragliding", time: "🕐 11:00 AM", dur: "Stay 1h", travel: null, coord: { top: "28%", left: "65%" } },
  ],
};

export default function MapViewScreen() {
  const [activeDay, setActiveDay] = useState(0);
  const stops = STOPS_BY_DAY[activeDay] ?? STOPS_BY_DAY[0];

  const handleShare = async () => {
    try {
      await Share.share({
        message: "Check out my Manali Day 1 itinerary on GST!\n\n📍 Snow Peak Lodge → Hadimba Temple → Van Vihar → Johnson's Café\n\nhttps://gst.app/itinerary/manali-6day",
        title: "Manali Itinerary · Day 1",
      });
    } catch {
      Alert.alert("Unable to share right now.");
    }
  };

  // Compute total distance/time per day (static per day for now)
  const distanceSummary: Record<number, string> = {
    0: "📍 Total: 8.4 km · ~38 min drive",
    1: "📍 Total: 14 km · ~40 min drive",
  };
  const totalBadge = distanceSummary[activeDay] ?? "📍 View only";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: P.navy }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={P.navy} />

      {/* Header */}
      <View style={{ backgroundColor: P.navy, paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 10 }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 15, fontWeight: "700", color: "#fff" }}>Day {activeDay + 1} Map · Jun {14 + activeDay}</Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)" }}>{stops.length} stops · Manali, HP · View only</Text>
        </View>
        <TouchableOpacity onPress={handleShare}
          style={{ backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 20, paddingHorizontal: 9, paddingVertical: 4 }}>
          <Text style={{ fontSize: 10, color: P.amber }}>↗ Share</Text>
        </TouchableOpacity>
      </View>

      {/* Day selector */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={{ backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: P.border, maxHeight: 38 }}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 7, paddingVertical: 6, alignItems: "center" }}>
        {DAYS.map((d, i) => (
          <TouchableOpacity key={d} onPress={() => setActiveDay(i)}
            style={{ paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, borderWidth: 1, borderColor: i === activeDay ? P.coral : P.border, backgroundColor: i === activeDay ? P.coral : "#fff" }}>
            <Text style={{ fontSize: 10, fontWeight: "500", color: i === activeDay ? "#fff" : P.muted }}>{d}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Map area */}
      <View style={{ height: 200, backgroundColor: "#daf0e0", position: "relative", overflow: "hidden", borderBottomWidth: 1, borderBottomColor: P.border }}>
        {/* Dot grid bg */}
        <View style={{ position: "absolute", inset: 0 as any, opacity: 0.4 }}>
          {Array.from({ length: 10 }).map((_, r) =>
            Array.from({ length: 14 }).map((_, c) => (
              <View key={`${r}-${c}`} style={{ position: "absolute", top: r * 20 + 4, left: c * 22 + 4, width: 2, height: 2, borderRadius: 1, backgroundColor: "#0a5" }} />
            ))
          )}
        </View>

        {/* Route line */}
        <View style={{ position: "absolute", top: "47%", left: "10%", right: "10%", height: 2,
          borderWidth: 1, borderStyle: "dashed", borderColor: P.coral, backgroundColor: "transparent" }} />

        {/* Stop pins */}
        {stops.map((stop) => (
          <TouchableOpacity key={stop.id} onPress={() => router.push("/(app)/personal/place-detail")}
            style={{ position: "absolute", top: stop.coord.top as any, left: stop.coord.left as any, alignItems: "center", zIndex: 10 }}>
            <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: stop.numBg, alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: "#fff",
              shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 4, elevation: 4 }}>
              <Text style={{ fontSize: 11, fontWeight: "700", color: "#fff" }}>{stop.num}</Text>
            </View>
            <View style={{ backgroundColor: "#fff", borderRadius: 6, paddingHorizontal: 5, paddingVertical: 2, marginTop: 2,
              shadowColor: "#000", shadowOpacity: 0.12, shadowRadius: 4, elevation: 2 }}>
              <Text style={{ fontSize: 8, fontWeight: "600", color: P.navy }}>{stop.name.split(" ")[0]}</Text>
            </View>
          </TouchableOpacity>
        ))}

        {/* Distance badge */}
        <View style={{ position: "absolute", bottom: 8, alignSelf: "center", left: "50%", transform: [{ translateX: -60 }],
          backgroundColor: "rgba(255,255,255,0.9)", borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: P.border }}>
          <Text style={{ fontSize: 8, color: P.navy, fontWeight: "500" }}>{totalBadge}</Text>
        </View>
      </View>

      {/* Read-only info banner */}
      <View style={{ backgroundColor: P.amberMid, paddingHorizontal: 14, paddingVertical: 6, flexDirection: "row", alignItems: "center", gap: 6 }}>
        <Text style={{ fontSize: 10 }}>👁</Text>
        <Text style={{ fontSize: 10, color: P.amberDark, flex: 1 }}>
          View only — to reorder or remove stops, go back to the itinerary.
        </Text>
      </View>

      {/* Stop list — read only */}
      <ScrollView style={{ flex: 1, backgroundColor: "#fff" }} showsVerticalScrollIndicator={false}>
        {stops.map((stop) => (
          <View key={stop.id}>
            <TouchableOpacity onPress={() => router.push("/(app)/personal/place-detail")}
              style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 10, gap: 10, borderBottomWidth: 1, borderBottomColor: P.cream2 }}
              activeOpacity={0.7}>
              <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: stop.numBg, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: 10, fontWeight: "700", color: "#fff" }}>{stop.num}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11, fontWeight: "600", color: P.text }}>{stop.name}</Text>
                <Text style={{ fontSize: 9, color: P.muted }}>{stop.time} · {stop.dur}</Text>
              </View>
              {/* Distances shown inline for each stop */}
              {stop.travel ? (
                <View style={{ backgroundColor: P.cream2, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 3 }}>
                  <Text style={{ fontSize: 8, color: P.muted }}>{stop.travel}</Text>
                </View>
              ) : null}
            </TouchableOpacity>
          </View>
        ))}

        <View style={{ height: 90 }} />
      </ScrollView>

      {/* Bottom bar — share only */}
      <View style={{ flexDirection: "row", gap: 8, padding: 12, backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: P.border }}>
        <TouchableOpacity onPress={() => router.back()}
          style={{ borderWidth: 1.5, borderColor: P.border, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 11, alignItems: "center" }}>
          <Text style={{ fontSize: 12, fontWeight: "500", color: P.text }}>← Back</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleShare}
          style={{ flex: 1, backgroundColor: P.coral, borderRadius: 10, padding: 12, alignItems: "center" }}
          activeOpacity={0.85}>
          <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>↗ Share Itinerary</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
