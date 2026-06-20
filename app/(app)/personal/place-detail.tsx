import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Alert, ScrollView, Share, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const PHOTOS = [
  { bg: "#7B3F00", emoji: "🛕" },
  { bg: "#1a6b3c", emoji: "🌲" },
  { bg: "#F4A33A", emoji: "🏔️" },
];

const DETAILS = [
  { icon: "🕐", text: "Open: 8:00 AM – 6:00 PM daily" },
  { icon: "📍", text: "Old Manali, Kullu District, HP" },
  { icon: "👗", text: "Dress code: Modest clothing required" },
  { icon: "⚡", text: "Best visited: early morning or evening" },
];

export default function PlaceDetailScreen() {
  const [saved, setSaved] = useState(false);
  const [inItinerary, setInItinerary] = useState(false);

  const handleShare = async () => {
    try {
      await Share.share({
        message: "Check out Hadimba Devi Temple on GST!\n\n📍 Old Manali · Heritage Site\n⭐ 4.8 · Free Entry · 1.5h visit\n\nhttps://gst.app/place/hadimba-devi-temple",
        title: "Hadimba Devi Temple",
      });
    } catch {
      Alert.alert("Unable to share right now.");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#7B3F00" }} edges={[]}>
      <StatusBar style="light" backgroundColor="#7B3F00" />

      {/* Hero */}
      <View style={{ height: 200, backgroundColor: "#7B3F00", alignItems: "center", justifyContent: "center", position: "relative" }}>
        <Text style={{ fontSize: 60, zIndex: 1 }}>🛕</Text>

        {/* Gradient overlay */}
        <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 100,
          backgroundColor: "rgba(0,0,0,0.5)" }} />

        {/* Top buttons */}
        <View style={{ position: "absolute", top: 44, left: 14, right: 14, flexDirection: "row", justifyContent: "space-between", zIndex: 10 }}>
          <TouchableOpacity onPress={() => router.back()}
            style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" }}>
            <Text style={{ fontSize: 14, color: "#fff" }}>←</Text>
          </TouchableOpacity>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity onPress={() => setSaved(!saved)}
              style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 14 }}>{saved ? "❤️" : "🤍"}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleShare}
              style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 14 }}>↗️</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Place name overlay */}
        <View style={{ position: "absolute", bottom: 14, left: 14, right: 14, zIndex: 10 }}>
          <Text style={{ fontSize: 18, fontWeight: "700", color: "#fff" }}>Hadimba Devi Temple</Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.75)", marginTop: 2 }}>📍 Old Manali · Heritage Site</Text>
        </View>
      </View>

      <ScrollView style={{ flex: 1, backgroundColor: "#fff" }} showsVerticalScrollIndicator={false}>
        <View style={{ padding: 16 }}>

          {/* Quick stats */}
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
            {[["★ 4.8", "Rating"], ["1.5h", "Suggested"], ["Free", "Entry"]].map(([val, lbl]) => (
              <View key={lbl} style={{ flex: 1, backgroundColor: P.cream2, borderRadius: 10, padding: 9, alignItems: "center" }}>
                <Text style={{ fontSize: 14, fontWeight: "700", color: lbl === "Entry" ? P.green : P.navy }}>{val}</Text>
                <Text style={{ fontSize: 9, color: P.muted, marginTop: 1 }}>{lbl}</Text>
              </View>
            ))}
          </View>

          {/* Description */}
          <Text style={{ fontSize: 11, color: P.text, lineHeight: 18, marginBottom: 14 }}>
            A 16th-century temple dedicated to Hadimba Devi, surrounded by ancient deodar cedar trees. The unique pagoda-style architecture and serene forest setting make it one of Manali's most iconic landmarks.
          </Text>

          {/* Photos */}
          <Text style={{ fontSize: 10, fontWeight: "600", color: P.muted, letterSpacing: 0.7, textTransform: "uppercase", marginBottom: 6, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: P.border }}>
            Photos
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {PHOTOS.map((p, i) => (
                <View key={i} style={{ width: 80, height: 60, borderRadius: 8, backgroundColor: p.bg, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontSize: 24 }}>{p.emoji}</Text>
                </View>
              ))}
            </View>
          </ScrollView>

          {/* Details */}
          <Text style={{ fontSize: 10, fontWeight: "600", color: P.muted, letterSpacing: 0.7, textTransform: "uppercase", marginBottom: 6, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: P.border }}>
            Details
          </Text>
          <View style={{ gap: 8, marginBottom: 14 }}>
            {DETAILS.map((d) => (
              <View key={d.text} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Text style={{ fontSize: 14 }}>{d.icon}</Text>
                <Text style={{ fontSize: 11, color: P.text, flex: 1 }}>{d.text}</Text>
              </View>
            ))}
          </View>

          {/* Mango tip */}
          <View style={{ backgroundColor: P.amberLight, borderLeftWidth: 3, borderLeftColor: P.amber, borderRadius: 10, padding: 11, flexDirection: "row", gap: 8, marginBottom: 14 }}>
            <Text style={{ fontSize: 16 }}>🐒</Text>
            <Text style={{ fontSize: 10, color: "#8B6A3A", lineHeight: 15, flex: 1 }}>
              <Text style={{ fontWeight: "700" }}>Mango tip: </Text>
              Arrive early to avoid crowds — the morning light through the cedar trees is magical. Shoes must be removed before entering.
            </Text>
          </View>

          {/* Businesses here */}
          <Text style={{ fontSize: 12, fontWeight: "700", color: P.navy, marginBottom: 8 }}>Businesses Here</Text>
          {[
            { emoji: "🏕️", name: "Himalayan Ventures", type: "Trek Guide · ★4.9", price: "₹2,000/day" },
            { emoji: "🚕", name: "Hill Cabs Co.", type: "Taxi · ★4.7", price: "₹2,400" },
          ].map((biz) => (
            <TouchableOpacity key={biz.name} onPress={() => router.push("/(app)/personal/business-profile")}
              style={{ flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderWidth: 1.5, borderColor: P.border, borderRadius: 12, padding: 11, gap: 10, marginBottom: 8 }}
              activeOpacity={0.8}>
              <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: P.greenBg, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: 20 }}>{biz.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11, fontWeight: "600", color: P.text }}>{biz.name}</Text>
                <Text style={{ fontSize: 10, color: P.muted }}>{biz.type}</Text>
              </View>
              <Text style={{ fontSize: 10, color: P.coral, fontWeight: "600" }}>{biz.price}</Text>
            </TouchableOpacity>
          ))}

          {/* Action buttons */}
          <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
            <TouchableOpacity
              style={{ flex: 1, borderWidth: 1.5, borderColor: P.border, borderRadius: 10, padding: 11, alignItems: "center" }}>
              <Text style={{ fontSize: 11, fontWeight: "500", color: P.text }}>Open in Maps 🗺️</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => { setInItinerary(true); Alert.alert("Added!", "Hadimba Devi Temple added to your itinerary."); }}
              style={{ flex: 1, backgroundColor: inItinerary ? P.green : P.coral, borderRadius: 10, padding: 11, alignItems: "center" }}
              activeOpacity={0.85}>
              <Text style={{ fontSize: 11, fontWeight: "700", color: "#fff" }}>
                {inItinerary ? "✓ In Itinerary" : "Keep in Itinerary ✓"}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: 20 }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
