import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Alert, ScrollView, Share, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

type Place = {
  id: string;
  emoji: string;
  name: string;
  time: string;
  dur: string;
  bg: string;
  travel: string | null;
};

type Day = {
  day: number;
  date: string;
  sub: string;
  places: Place[];
};

const INITIAL_DAYS: Day[] = [
  {
    day: 1, date: "Jun 14", sub: "Arrival + Old Manali",
    places: [
      { id: "p1", emoji: "✈️", name: "Arrive Manali · Check-in", time: "2:00 PM · Snow Peak Lodge", dur: "1h", bg: P.blueBg, travel: "🚗 12 min · 4.2 km" },
      { id: "p2", emoji: "🛕", name: "Hadimba Devi Temple", time: "3:30 PM · Heritage site", dur: "1.5h", bg: P.amberMid, travel: "🚶 8 min walk" },
      { id: "p3", emoji: "🌲", name: "Van Vihar National Park", time: "5:00 PM · Nature walk", dur: "1h", bg: P.greenBg, travel: "🚗 5 min · 1.8 km" },
      { id: "p4", emoji: "🍜", name: "Dinner: Johnson's Café", time: "7:30 PM · Highly rated", dur: "1.5h", bg: P.coralBg, travel: null },
    ],
  },
  {
    day: 2, date: "Jun 15", sub: "Solang Valley · Paragliding",
    places: [
      { id: "p5", emoji: "🏔️", name: "Solang Valley", time: "8:00 AM · 90 min drive", dur: "3h", bg: P.coralBg, travel: "🚗 40 min · 14 km" },
      { id: "p6", emoji: "🪂", name: "Paragliding", time: "11:00 AM · ₹2,500/person", dur: "1h", bg: P.lilacBg, travel: null },
    ],
  },
  {
    day: 3, date: "Jun 16", sub: "Rohtang Pass",
    places: [
      { id: "p7", emoji: "🏔️", name: "Rohtang Pass", time: "7:00 AM · Permit required", dur: "4h", bg: P.blueBg, travel: "🚗 51 min · 51 km" },
      { id: "p8", emoji: "❄️", name: "Snow Point Activities", time: "11:00 AM · Snow games", dur: "2h", bg: P.cream2, travel: null },
    ],
  },
];

const PARTNERS = [
  { emoji: "🏡", name: "Snow Peak Lodge", type: "Hotel · ★4.8" },
  { emoji: "🏕️", name: "Himalayan Guides", type: "Trek · ★4.9" },
  { emoji: "🚕", name: "Hill Cabs Co.", type: "Cab · ★4.7" },
];

const BUDGET_ROWS = [
  ["🏡 Accommodation", "₹12,000"],
  ["🚗 Transport", "₹8,500"],
  ["🪂 Activities", "₹6,000"],
  ["🍜 Food", "₹4,500"],
  ["🛍️ Misc", "₹1,500"],
];

export default function ItineraryScreen() {
  const [expanded, setExpanded] = useState<number[]>([1]);
  const [days, setDays] = useState<Day[]>(INITIAL_DAYS);

  const handleShare = async () => {
    try {
      await Share.share({
        message: "Check out my Manali 6-Day itinerary on GST!\n\n📍 Manali, Himachal Pradesh\n📅 Jun 14–20 · 18 places · ₹32,500 est.\n\nhttps://gst.app/itinerary/manali-6day",
        title: "Manali 6-Day Itinerary",
      });
    } catch {
      Alert.alert("Unable to share right now.");
    }
  };

  const handleAddStop = (dayNum: number) => {
    Alert.alert(
      `Add stop to Day ${dayNum}`,
      "Search for a place to add:",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Search Places", onPress: () => router.push("/(app)/personal/search-discover") },
      ],
    );
  };

  const removePlace = (dayNum: number, placeId: string) => {
    Alert.alert(
      "Remove stop",
      "Remove this stop from your itinerary?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => {
            setDays((prev) =>
              prev.map((d) =>
                d.day === dayNum
                  ? { ...d, places: d.places.filter((p) => p.id !== placeId) }
                  : d
              )
            );
          },
        },
      ]
    );
  };

  const movePlace = (dayNum: number, index: number, direction: "up" | "down") => {
    setDays((prev) =>
      prev.map((d) => {
        if (d.day !== dayNum) return d;
        const places = [...d.places];
        const targetIndex = direction === "up" ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= places.length) return d;
        [places[index], places[targetIndex]] = [places[targetIndex], places[index]];
        return { ...d, places };
      })
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: P.lilac }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={P.lilac} />

      {/* Header */}
      <View style={{ backgroundColor: P.lilac, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 15, fontWeight: "700", color: "#fff" }}>Manali · 6 Days 🏔️</Text>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.65)" }}>AI generated · Tap to customise</Text>
          </View>
        </View>

        {/* Budget card */}
        <View style={{ backgroundColor: P.navy, borderRadius: 14, padding: 13 }}>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", marginBottom: 4 }}>Estimated total budget</Text>
          <Text style={{ fontSize: 22, fontWeight: "700", color: P.amber, marginBottom: 8 }}>₹32,500</Text>
          {BUDGET_ROWS.map(([cat, val]) => (
            <View key={cat} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.08)" }}>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.6)" }}>{cat}</Text>
              <Text style={{ fontSize: 10, fontWeight: "600", color: "#fff" }}>{val}</Text>
            </View>
          ))}
        </View>
      </View>

      <ScrollView style={{ flex: 1, backgroundColor: P.cream }} showsVerticalScrollIndicator={false}>

        {/* AI-matched partners */}
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6 }}>
          <Text style={{ fontSize: 12, fontWeight: "600", color: P.navy }}>AI-matched partners 🤝</Text>
          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: "/(app)/personal/search-discover",
                params: { tab: "3", location: "Manali" },
              })
            }
          >
            <Text style={{ fontSize: 11, color: P.coral, fontWeight: "500" }}>All →</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, paddingBottom: 10 }}>
          {PARTNERS.map((p) => (
            <TouchableOpacity
              key={p.name}
              onPress={() => router.push("/(app)/personal/place-detail")}
              style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: P.border, borderRadius: 12, padding: 10, minWidth: 124 }}
            >
              <Text style={{ fontSize: 18, marginBottom: 4 }}>{p.emoji}</Text>
              <Text style={{ fontSize: 10, fontWeight: "600", color: P.text }}>{p.name}</Text>
              <Text style={{ fontSize: 9, color: P.muted }}>{p.type}</Text>
              <Text style={{ fontSize: 9, color: P.coral, marginTop: 3, fontWeight: "500" }}>View →</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Day cards */}
        {days.map((day) => {
          const isOpen = expanded.includes(day.day);
          return (
            <View key={day.day} style={{ marginHorizontal: 16, marginBottom: 10, backgroundColor: "#fff", borderWidth: 1.5, borderColor: P.border, borderRadius: 14, overflow: "hidden" }}>

              {/* Day header */}
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setExpanded((p) => isOpen ? p.filter((d) => d !== day.day) : [...p, day.day])}
                style={{ backgroundColor: P.navy, padding: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}
              >
                <View>
                  <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>Day {day.day} · {day.date}</Text>
                  <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.5)" }}>{day.sub}</Text>
                </View>
                {isOpen
                  ? <Text style={{ fontSize: 10, color: P.amber, fontWeight: "500" }}>✏️ Edit day</Text>
                  : <Text style={{ fontSize: 12, color: "rgba(255,255,255,0.5)" }}>{day.places.length} places ›</Text>
                }
              </TouchableOpacity>

              {/* Places */}
              {isOpen && day.places.map((place, i) => (
                <View key={place.id}>
                  <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 10, gap: 10 }}>
                    {/* Up / Down buttons */}
                    <View style={{ alignItems: "center", gap: 2 }}>
                      <TouchableOpacity
                        onPress={() => movePlace(day.day, i, "up")}
                        disabled={i === 0}
                        style={{
                          width: 24, height: 24, borderRadius: 12,
                          backgroundColor: i === 0 ? P.cream2 : P.lilacBg,
                          alignItems: "center", justifyContent: "center",
                        }}
                      >
                        <Text style={{ fontSize: 10, color: i === 0 ? P.muted : P.lilac, lineHeight: 14 }}>▲</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => movePlace(day.day, i, "down")}
                        disabled={i === day.places.length - 1}
                        style={{
                          width: 24, height: 24, borderRadius: 12,
                          backgroundColor: i === day.places.length - 1 ? P.cream2 : P.lilacBg,
                          alignItems: "center", justifyContent: "center",
                        }}
                      >
                        <Text style={{ fontSize: 10, color: i === day.places.length - 1 ? P.muted : P.lilac, lineHeight: 14 }}>▼</Text>
                      </TouchableOpacity>
                    </View>

                    {/* Place icon */}
                    <TouchableOpacity
                      onPress={() => router.push("/(app)/personal/place-detail")}
                      style={{ flexDirection: "row", alignItems: "center", flex: 1, gap: 10 }}
                      activeOpacity={0.7}
                    >
                      <View style={{ width: 34, height: 34, borderRadius: 9, backgroundColor: place.bg, alignItems: "center", justifyContent: "center" }}>
                        <Text style={{ fontSize: 16 }}>{place.emoji}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 11, fontWeight: "600", color: P.text }}>{place.name}</Text>
                        <Text style={{ fontSize: 10, color: P.muted, marginTop: 1 }}>🕐 {place.time}</Text>
                      </View>
                      <View style={{ backgroundColor: P.cream2, borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2 }}>
                        <Text style={{ fontSize: 9, color: P.muted }}>{place.dur}</Text>
                      </View>
                    </TouchableOpacity>

                    {/* Remove button */}
                    <TouchableOpacity
                      onPress={() => removePlace(day.day, place.id)}
                      style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: "#FEE2E2", alignItems: "center", justifyContent: "center" }}
                    >
                      <Text style={{ fontSize: 13, color: "#DC2626" }}>✕</Text>
                    </TouchableOpacity>
                  </View>

                  {place.travel && (
                    <View style={{ paddingLeft: 66, paddingVertical: 3, paddingRight: 12, backgroundColor: P.cream }}>
                      <Text style={{ fontSize: 9, color: P.muted }}>{place.travel}</Text>
                    </View>
                  )}
                </View>
              ))}

              {/* Add a place */}
              {isOpen && (
                <TouchableOpacity
                  onPress={() => handleAddStop(day.day)}
                  style={{ flexDirection: "row", alignItems: "center", gap: 8, padding: 10, borderTopWidth: 1, borderTopColor: P.cream2 }}
                >
                  <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: P.lilac, borderStyle: "dashed", alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 14, color: P.lilac, lineHeight: 20 }}>+</Text>
                  </View>
                  <Text style={{ fontSize: 11, color: P.lilac, fontWeight: "500" }}>Add a place to Day {day.day}</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom bar */}
      <View style={{ flexDirection: "row", gap: 8, padding: 12, backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: P.border }}>
        <TouchableOpacity onPress={() => router.back()}
          style={{ borderWidth: 1.5, borderColor: P.border, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 11, alignItems: "center" }}>
          <Text style={{ fontSize: 12, fontWeight: "500", color: P.text }}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push("/(app)/personal/map-view")}
          style={{ flex: 1, backgroundColor: P.coral, borderRadius: 10, padding: 12, alignItems: "center" }}
          activeOpacity={0.85}
        >
          <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>📍 View on Map</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
