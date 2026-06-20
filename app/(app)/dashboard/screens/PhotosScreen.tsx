import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { C } from "../tokens";

const PHOTO_TABS = [
  "Exterior 🏛️",
  "Interior 🛋️",
  "Rooms 🛏️",
  "Dining 🍽️",
  "Facilities 🏊",
];

const EXTERIOR = [
  { emoji: "🏨", cover: true, ai: false },
  { emoji: "🌅", cover: false, ai: false },
  { emoji: "🚪", cover: false, ai: true },
];

const INTERIOR = [
  { emoji: "🏛️", cover: false, ai: false },
  { emoji: "🍽️", cover: false, ai: false },
  { emoji: "🛁", cover: false, ai: false },
];

function PhotoGrid({
  photos,
  onAdd,
}: {
  photos: typeof EXTERIOR;
  onAdd: () => void;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        paddingHorizontal: 16,
        gap: 6,
        marginBottom: 4,
      }}
    >
      {photos.map((p, i) => (
        <View
          key={i}
          style={{
            width: "30%",
            aspectRatio: 1,
            borderRadius: 9,
            overflow: "hidden",
            borderWidth: 1.5,
            borderColor: p.cover ? C.amber : C.border,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: C.cream2,
          }}
        >
          <Text style={{ fontSize: 22 }}>{p.emoji}</Text>
          {p.cover && (
            <View
              style={{
                position: "absolute",
                bottom: 4,
                left: 4,
                backgroundColor: C.amber,
                borderRadius: 4,
                paddingHorizontal: 5,
                paddingVertical: 2,
              }}
            >
              <Text style={{ fontSize: 7, fontWeight: "700", color: "#fff" }}>
                COVER
              </Text>
            </View>
          )}
          {p.ai && (
            <View
              style={{
                position: "absolute",
                top: 4,
                right: 4,
                backgroundColor: C.teal,
                borderRadius: 4,
                paddingHorizontal: 5,
                paddingVertical: 2,
              }}
            >
              <Text style={{ fontSize: 7, fontWeight: "700", color: "#fff" }}>
                AI ✦
              </Text>
            </View>
          )}
        </View>
      ))}
      <TouchableOpacity
        onPress={onAdd}
        style={{
          width: "30%",
          aspectRatio: 1,
          borderRadius: 9,
          borderWidth: 1.5,
          borderStyle: "dashed",
          borderColor: C.border,
          backgroundColor: "#FAFAF8",
          alignItems: "center",
          justifyContent: "center",
          gap: 3,
        }}
      >
        <Text style={{ fontSize: 18 }}>+</Text>
        <Text style={{ fontSize: 9, color: "#B8AFA6" }}>Add photo</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function PhotosScreen({ onBack }: { onBack: () => void }) {
  const [activeTab, setActiveTab] = useState(0);
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.cream }}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={{
          backgroundColor: C.navy,
          paddingHorizontal: 16,
          paddingTop: 48,
          paddingBottom: 14,
        }}
      >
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
          <View>
            <Text style={{ fontSize: 18, fontWeight: "700", color: "#fff" }}>
              Photo Management
            </Text>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>
              Grand Pavilion Hotel · 8 of 10 uploaded
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Plan limit */}
      <View
        style={{
          marginHorizontal: 16,
          marginTop: 10,
          marginBottom: 8,
          backgroundColor: C.amberLight,
          borderLeftWidth: 3,
          borderLeftColor: C.amber,
          borderRadius: 6,
          paddingHorizontal: 10,
          paddingVertical: 7,
        }}
      >
        <Text style={{ fontSize: 10, color: "#8B6A3A" }}>
          📋 <Text style={{ fontWeight: "700" }}>Standard Plan:</Text> Up to 10
          photos.{" "}
          <Text style={{ color: C.amber, fontWeight: "600" }}>
            Upgrade for 20 →
          </Text>
        </Text>
      </View>

      {/* AI cover suggestion */}
      <View
        style={{
          marginHorizontal: 16,
          marginBottom: 10,
          backgroundColor: C.tealBg,
          borderWidth: 1,
          borderColor: "rgba(13,115,119,0.2)",
          borderRadius: 10,
          padding: 10,
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
        }}
      >
        <Text style={{ fontSize: 18 }}>🤖</Text>
        <Text style={{ flex: 1, fontSize: 10, color: C.teal, lineHeight: 15 }}>
          <Text style={{ fontWeight: "700" }}>AI recommends</Text> photo 3 as
          your cover — best brightness and subject clarity.
        </Text>
        <TouchableOpacity
          style={{
            backgroundColor: C.teal,
            borderRadius: 7,
            paddingHorizontal: 10,
            paddingVertical: 6,
          }}
        >
          <Text style={{ fontSize: 9, fontWeight: "600", color: "#fff" }}>
            Apply
          </Text>
        </TouchableOpacity>
      </View>

      {/* Photo category tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          gap: 6,
          paddingBottom: 4,
        }}
      >
        {PHOTO_TABS.map((t, i) => (
          <TouchableOpacity
            key={t}
            onPress={() => setActiveTab(i)}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 5,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: activeTab === i ? C.navy : C.border,
              backgroundColor: activeTab === i ? C.navy : "#fff",
            }}
          >
            <Text
              style={{
                fontSize: 10,
                fontWeight: "500",
                color: activeTab === i ? "#fff" : C.muted,
              }}
            >
              {t}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text
        style={{
          paddingHorizontal: 16,
          paddingTop: 8,
          paddingBottom: 4,
          fontSize: 10,
          color: C.muted,
        }}
      >
        Exterior (3 photos) · Long-press to reorder
      </Text>
      <PhotoGrid photos={EXTERIOR} onAdd={() => {}} />

      <Text
        style={{
          paddingHorizontal: 16,
          paddingTop: 4,
          paddingBottom: 4,
          fontSize: 10,
          color: C.muted,
        }}
      >
        Interior (3 photos)
      </Text>
      <PhotoGrid photos={INTERIOR} onAdd={() => {}} />

      {/* Upload zone */}
      <TouchableOpacity
        style={{
          marginHorizontal: 16,
          marginTop: 8,
          marginBottom: 24,
          borderWidth: 2,
          borderStyle: "dashed",
          borderColor: C.border,
          borderRadius: 12,
          padding: 14,
          alignItems: "center",
          backgroundColor: "#FAFAF8",
        }}
      >
        <Text style={{ fontSize: 24, marginBottom: 4 }}>📸</Text>
        <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>
          Drag &amp; drop or choose photos
        </Text>
        <Text style={{ fontSize: 10, color: C.muted, marginVertical: 4 }}>
          JPG, PNG, HEIC · Min 1280×720px · Max 10MB
        </Text>
        <View
          style={{
            backgroundColor: C.navy,
            borderRadius: 8,
            paddingHorizontal: 16,
            paddingVertical: 7,
          }}
        >
          <Text style={{ fontSize: 11, fontWeight: "500", color: "#fff" }}>
            Choose up to 10 photos
          </Text>
        </View>
      </TouchableOpacity>
    </ScrollView>
  );
}
