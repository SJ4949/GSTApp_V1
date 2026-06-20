import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const PACKING_ITEMS = [
  {
    id: "i1",
    emoji: "🧥",
    name: "Waterproof jacket",
    cat: "Clothing",
    checked: true,
  },
  {
    id: "i2",
    emoji: "🧤",
    name: "Thermal innerwear (2 sets)",
    cat: "Clothing",
    checked: true,
  },
  {
    id: "i3",
    emoji: "🥾",
    name: "Trekking boots",
    cat: "Clothing",
    checked: false,
  },
  {
    id: "i4",
    emoji: "🧴",
    name: "Sunscreen SPF 50+",
    cat: "Essentials",
    checked: true,
  },
  {
    id: "i5",
    emoji: "💊",
    name: "First-aid kit",
    cat: "Essentials",
    checked: false,
  },
  {
    id: "i6",
    emoji: "🔦",
    name: "Head torch + batteries",
    cat: "Gear",
    checked: true,
  },
  {
    id: "i7",
    emoji: "🎒",
    name: "Daypack (20–30L)",
    cat: "Gear",
    checked: false,
  },
  {
    id: "i8",
    emoji: "📸",
    name: "Camera + extra memory card",
    cat: "Gear",
    checked: true,
  },
  {
    id: "i9",
    emoji: "💊",
    name: "Altitude sickness tablets",
    cat: "Medical",
    checked: false,
  },
  {
    id: "i10",
    emoji: "🪪",
    name: "ID & permit copies",
    cat: "Documents",
    checked: true,
  },
];

export default function MangoPackingScreen() {
  const [items, setItems] = useState(PACKING_ITEMS);
  const checked = items.filter((i) => i.checked).length;

  function toggle(id: string) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item,
      ),
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={P.coral} />
      <View
        style={{
          backgroundColor: P.coral,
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
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>
              🐒 Mango's Packing List
            </Text>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.65)" }}>
              Manali · Jun 14 · 7 days away
            </Text>
          </View>
          <View
            style={{
              backgroundColor: "rgba(255,255,255,0.2)",
              borderRadius: 8,
              paddingHorizontal: 10,
              paddingVertical: 5,
            }}
          >
            <Text style={{ fontSize: 11, fontWeight: "700", color: "#fff" }}>
              {checked}/{items.length} ✓
            </Text>
          </View>
        </View>
        {/* Progress */}
        <View
          style={{
            height: 5,
            backgroundColor: "rgba(255,255,255,0.2)",
            borderRadius: 3,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: `${(checked / items.length) * 100}%`,
              height: "100%",
              backgroundColor: "#fff",
              borderRadius: 3,
            }}
          />
        </View>
      </View>

      {/* Weather context */}
      <View
        style={{
          backgroundColor: P.skyBg,
          paddingHorizontal: 14,
          paddingVertical: 8,
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          borderBottomWidth: 1,
          borderBottomColor: P.border,
        }}
      >
        <Text style={{ fontSize: 18 }}>🌤️</Text>
        <Text style={{ fontSize: 10, color: P.sky, fontWeight: "500" }}>
          Manali forecast: 8–18°C · Partly cloudy · Pack warm layers
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: P.cream }}
        showsVerticalScrollIndicator={false}
      >
        {/* Group by category */}
        {["Clothing", "Essentials", "Gear", "Medical", "Documents"].map(
          (cat) => {
            const catItems = items.filter((i) => i.cat === cat);
            if (!catItems.length) return null;
            return (
              <View key={cat} style={{ margin: 14, marginBottom: 0 }}>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "700",
                    color: P.navy,
                    marginBottom: 6,
                  }}
                >
                  {cat}
                </Text>
                <View
                  style={{
                    backgroundColor: "#fff",
                    borderWidth: 1.5,
                    borderColor: P.border,
                    borderRadius: 12,
                    overflow: "hidden",
                    marginBottom: 10,
                  }}
                >
                  {catItems.map((item, i) => (
                    <TouchableOpacity
                      key={item.id}
                      onPress={() => toggle(item.id)}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        padding: 11,
                        gap: 10,
                        borderBottomWidth: i < catItems.length - 1 ? 1 : 0,
                        borderBottomColor: P.cream2,
                        backgroundColor: item.checked ? "#FAFDF9" : "#fff",
                      }}
                      activeOpacity={0.7}
                    >
                      <View
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: 5,
                          borderWidth: 2,
                          borderColor: item.checked ? P.green : P.border,
                          backgroundColor: item.checked ? P.green : "#fff",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {item.checked && (
                          <Text style={{ fontSize: 12, color: "#fff" }}>✓</Text>
                        )}
                      </View>
                      <Text style={{ fontSize: 16 }}>{item.emoji}</Text>
                      <Text
                        style={{
                          flex: 1,
                          fontSize: 11,
                          color: item.checked ? P.muted : P.text,
                          textDecorationLine: item.checked
                            ? "line-through"
                            : "none",
                        }}
                      >
                        {item.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            );
          },
        )}

        {/* Mango tip */}
        <View
          style={{
            marginHorizontal: 14,
            marginTop: 4,
            marginBottom: 14,
            backgroundColor: P.amberLight,
            borderLeftWidth: 3,
            borderLeftColor: P.amber,
            borderRadius: 10,
            padding: 10,
            flexDirection: "row",
            gap: 8,
          }}
        >
          <Text style={{ fontSize: 16 }}>🐒</Text>
          <Text
            style={{ fontSize: 10, color: "#8B6A3A", lineHeight: 15, flex: 1 }}
          >
            Mango says: Rohtang Pass requires a pollution permit (₹500). Book
            online at least 2 days in advance — queues are long!
          </Text>
        </View>

        <View style={{ padding: 14 }}>
          <TouchableOpacity
            style={{
              backgroundColor: P.coral,
              borderRadius: 12,
              padding: 12,
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>
              + Add Item
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push("/(app)/personal/mango-chat")}
            style={{
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: P.border,
              borderRadius: 12,
              padding: 12,
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: "600", color: P.navy }}>
              🐒 Ask Mango to customise list
            </Text>
          </TouchableOpacity>
        </View>
        <View style={{ height: 8 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
