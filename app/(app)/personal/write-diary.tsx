import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const PHOTOS = [
  { id: "ph1", emoji: "🏔️", heroBg: "#1a3a5c" },
  { id: "ph2", emoji: "🌲", heroBg: "#1B5E20" },
  { id: "ph3", emoji: "🌅", heroBg: P.coralDark },
];

export default function WriteDiaryScreen() {
  const [isPrivate, setIsPrivate] = useState(false);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={P.navy} />
      <View
        style={{
          backgroundColor: P.navy,
          paddingHorizontal: 16,
          paddingVertical: 12,
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
        }}
      >
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>
            ✍️ Write Diary Entry
          </Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.6)" }}>
            Kheerganga Magic · Mar 15, 2025
          </Text>
        </View>
        <TouchableOpacity
          style={{
            backgroundColor: P.amber,
            borderRadius: 8,
            paddingHorizontal: 10,
            paddingVertical: 5,
          }}
        >
          <Text style={{ fontSize: 10, fontWeight: "700", color: "#fff" }}>
            Publish
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: P.cream }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16 }}
      >
        {/* Title input */}
        <View
          style={{
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: P.border,
            borderRadius: 12,
            padding: 12,
            marginBottom: 10,
          }}
        >
          <Text style={{ fontSize: 16, fontWeight: "700", color: P.navy }}>
            Kheerganga Magic
          </Text>
        </View>

        {/* Location + date row */}
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 10 }}>
          <View
            style={{
              flex: 1,
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: P.border,
              borderRadius: 10,
              padding: 9,
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
            }}
          >
            <Text style={{ fontSize: 12 }}>📍</Text>
            <Text style={{ fontSize: 11, color: P.lilac, fontWeight: "500" }}>
              Kasol, Himachal Pradesh
            </Text>
          </View>
          <View
            style={{
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: P.border,
              borderRadius: 10,
              padding: 9,
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
            }}
          >
            <Text style={{ fontSize: 12 }}>📅</Text>
            <Text style={{ fontSize: 11, color: P.text }}>Mar 15</Text>
          </View>
        </View>

        {/* Photo strip */}
        <View style={{ marginBottom: 10 }}>
          <Text
            style={{
              fontSize: 10,
              fontWeight: "600",
              color: P.muted,
              marginBottom: 6,
            }}
          >
            Photos (3 of 8 attached)
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {PHOTOS.map((ph) => (
                <View
                  key={ph.id}
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: 10,
                    backgroundColor: ph.heroBg,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ fontSize: 34 }}>{ph.emoji}</Text>
                </View>
              ))}
              <TouchableOpacity
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 10,
                  backgroundColor: P.cream2,
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 1.5,
                  borderColor: P.border,
                  borderStyle: "dashed",
                }}
              >
                <Text style={{ fontSize: 24, color: P.muted }}>＋</Text>
                <Text style={{ fontSize: 8, color: P.muted, marginTop: 2 }}>
                  Add photo
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>

        {/* Rich text body */}
        <View
          style={{
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: P.border,
            borderRadius: 12,
            padding: 12,
            marginBottom: 10,
            minHeight: 180,
          }}
        >
          <Text style={{ fontSize: 12, color: P.text, lineHeight: 20 }}>
            The morning light at Kheerganga was unlike anything I'd seen before.
            After a 13km muddy trek through pine forests and small cascading
            streams, we finally reached the hot springs just as the clouds
            broke.{"\n\n"}
            The steam rising from the natural pools, the snow-capped peaks
            reflected in the water, and the complete silence except for birdsong
            — it felt sacred. No phone signal for 3 days. Just presence.{"\n\n"}
            This is why I travel. Not for the photos (though these ones are
            pretty incredible 😅), but for moments that reset something deep
            inside you.
          </Text>
          <Text
            style={{
              fontSize: 9,
              color: P.muted,
              marginTop: 10,
              textAlign: "right",
            }}
          >
            489 / ∞
          </Text>
        </View>

        {/* Formatting tools */}
        <View style={{ flexDirection: "row", gap: 6, marginBottom: 14 }}>
          {["B", "I", "H2", "•", "🔗", "📍", "💬"].map((tool) => (
            <TouchableOpacity
              key={tool}
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                backgroundColor: "#fff",
                borderWidth: 1.5,
                borderColor: P.border,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: "600", color: P.muted }}>
                {tool}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Privacy toggle */}
        <TouchableOpacity
          onPress={() => setIsPrivate(!isPrivate)}
          style={{
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: P.border,
            borderRadius: 12,
            padding: 11,
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            marginBottom: 14,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 11, fontWeight: "600", color: P.text }}>
              {isPrivate ? "🔒 Private Entry" : "🌍 Public Entry"}
            </Text>
            <Text style={{ fontSize: 10, color: P.muted, marginTop: 1 }}>
              {isPrivate
                ? "Only you can see this entry"
                : "Visible to your followers"}
            </Text>
          </View>
          <View
            style={{
              width: 42,
              height: 24,
              borderRadius: 12,
              backgroundColor: isPrivate ? P.navy : P.greenBg,
              justifyContent: "center",
              paddingHorizontal: 2,
            }}
          >
            <View
              style={{
                width: 20,
                height: 20,
                borderRadius: 10,
                backgroundColor: "#fff",
                alignSelf: isPrivate ? "flex-end" : "flex-start",
              }}
            />
          </View>
        </TouchableOpacity>

        {/* Linked trip */}
        <View
          style={{
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: P.border,
            borderRadius: 12,
            padding: 11,
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            marginBottom: 14,
          }}
        >
          <Text style={{ fontSize: 20 }}>🗺️</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 11, fontWeight: "600", color: P.text }}>
              Linked to itinerary
            </Text>
            <Text style={{ fontSize: 10, color: P.lilac }}>
              Kasol · Mar 14–16 · 3 days
            </Text>
          </View>
          <Text style={{ fontSize: 10, color: P.muted }}>Change →</Text>
        </View>

        <TouchableOpacity
          onPress={() => router.back()}
          style={{
            backgroundColor: P.navy,
            borderRadius: 12,
            padding: 13,
            alignItems: "center",
          }}
          activeOpacity={0.85}
        >
          <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>
            ✍️ Save & Publish
          </Text>
        </TouchableOpacity>
        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
