import { useRouter } from "expo-router";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { C } from "../tokens";

const CATEGORIES = [
  {
    id: "hotel",
    icon: "🏨",
    name: "Hotels & Homestays",
    desc: "",
    listed: false,
    route: "/(app)/biz/add-hotel",
  },
  {
    id: "travel",
    icon: "✈️",
    name: "Travel Agents",
    desc: "Packages & custom trips",
    listed: false,
    route: "/(app)/biz/add-travel-agent",
  },
  {
    id: "trek",
    icon: "🏕️",
    name: "Trek Guides",
    desc: "",
    listed: false,
    route: "/(app)/biz/add-trek-guide",
  },
  {
    id: "adventure",
    icon: "🪂",
    name: "Adventure Activities",
    desc: "Rafting, paragliding, bungee",
    listed: false,
    route: "/(app)/biz/add-adventure-activity",
  },
  {
    id: "cab",
    icon: "🚕",
    name: "Cab / Taxi Services",
    desc: "Per-day & multi-day rates",
    listed: false,
    route: "/(app)/biz/add-taxi-driver",
    selected: true,
  },
  {
    id: "ride",
    icon: "🛵",
    name: "Ride Rentals",
    desc: "Self-drive cars & bikes",
    listed: false,
    route: "/(app)/biz/add-ride-rental",
  },
  {
    id: "gear",
    icon: "🎒",
    name: "Gear & Apparel",
    desc: "Outdoor clothing & equipment",
    listed: false,
    route: "/(app)/biz/add-gear-apparel",
  },
];

export default function AddListingScreen({ onBack }: { onBack?: () => void }) {
  const router = useRouter();
  const [selected, setSelected] = useState("cab");

  const sel = CATEGORIES.find((c) => c.id === selected);

  function handleContinue(id: string) {
    const cat = CATEGORIES.find((c) => c.id === id);
    if (cat?.route) {
      router.push(cat.route as any);
    }
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.cream }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View
        style={{
          backgroundColor: C.navy,
          paddingHorizontal: 16,
          paddingTop: 48,
          paddingBottom: 18,
        }}
      >
        {onBack && (
          <TouchableOpacity
            onPress={onBack}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              marginBottom: 10,
            }}
          >
            <View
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
            </View>
            <Text style={{ fontSize: 16, fontWeight: "700", color: "#fff" }}>
              Add Listing
            </Text>
          </TouchableOpacity>
        )}
        {!onBack && (
          <Text
            style={{
              fontSize: 18,
              fontWeight: "700",
              color: "#fff",
              marginBottom: 2,
            }}
          >
            Add Listing
          </Text>
        )}
        <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>
          Choose a category
        </Text>
      </View>

      <View style={{ height: 8 }} />

      {/* Category grid */}
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 10,
          paddingHorizontal: 16,
          paddingBottom: 10,
        }}
      >
        {CATEGORIES.map((cat) => {
          return (
            <TouchableOpacity
              key={cat.id}
              onPress={() => handleContinue(cat.id)}
              style={{
                width: "47%",
                backgroundColor: cat.listed ? C.greenBg : "#fff",
                borderWidth: 1.5,
                borderColor: cat.listed ? C.green : C.border,
                borderRadius: 14,
                padding: 12,
                gap: 7,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: cat.listed ? "rgba(27,122,85,0.1)" : "#fff",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 19 }}>{cat.icon}</Text>
              </View>
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "600",
                  color: C.text,
                  lineHeight: 16,
                }}
              >
                {cat.name}
              </Text>
              {cat.desc ? (
                <Text style={{ fontSize: 9, color: C.muted, lineHeight: 14 }}>
                  {cat.desc}
                </Text>
              ) : null}
              {cat.listed && (
                <View
                  style={{
                    backgroundColor: C.greenBg,
                    borderWidth: 1,
                    borderColor: "#B8E0CF",
                    borderRadius: 20,
                    paddingHorizontal: 7,
                    paddingVertical: 2,
                    alignSelf: "flex-start",
                  }}
                >
                  <Text
                    style={{ fontSize: 8, fontWeight: "600", color: C.green }}
                  >
                    ✓ Listed
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>


      {/* Plan slot alert */}
      <View
        style={{
          marginHorizontal: 16,
          marginBottom: 10,
          backgroundColor: C.amberLight,
          borderLeftWidth: 3,
          borderLeftColor: C.amber,
          borderRadius: 10,
          padding: 10,
          flexDirection: "row",
          gap: 8,
        }}
      >
        <Text style={{ fontSize: 13 }}>⭐</Text>
        <Text
          style={{ fontSize: 10, color: "#8B6A3A", lineHeight: 15, flex: 1 }}
        >
          <Text style={{ fontWeight: "700" }}>Standard Plan: </Text>3 of 5
          listing slots used.{" "}
          <Text style={{ color: C.amber, fontWeight: "600" }}>
            Upgrade to Premium for unlimited →
          </Text>
        </Text>
      </View>
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}
