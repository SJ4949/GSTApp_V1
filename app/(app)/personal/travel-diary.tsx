import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const DIARY_ENTRIES = [
  {
    id: "d1",
    emoji: "🏔️",
    heroBg: "#1a3a5c",
    title: "Kheerganga Magic",
    dest: "Kasol, HP",
    date: "Mar 15, 2025",
    preview:
      "The morning light at Kheerganga was unlike anything I'd seen before. After a 13km muddy trek...",
    photos: 8,
    reads: 42,
    likes: 18,
    private: false,
  },
  {
    id: "d2",
    emoji: "🌊",
    heroBg: P.coralDark,
    title: "Half Moon Beach Sunset",
    dest: "Gokarna, Karnataka",
    date: "Jan 22, 2025",
    preview:
      "No filter needed. The sky turned forty shades of orange at Half Moon Beach...",
    photos: 12,
    reads: 67,
    likes: 31,
    private: false,
  },
  {
    id: "d3",
    emoji: "🌙",
    heroBg: P.navy,
    title: "Solo Night in Jaisalmer",
    dest: "Jaisalmer, Rajasthan",
    date: "Dec 5, 2024",
    preview:
      "Sleeping under a million stars in the Thar Desert changed my perspective on solitude...",
    photos: 5,
    reads: 0,
    likes: 0,
    private: true,
  },
];

const FRIEND_ENTRIES = [
  {
    id: "f1",
    initials: "RS",
    userBg: P.lilacBg,
    userColor: P.lilac,
    user: "rohan_adventures",
    dest: "Spiti Valley",
    date: "Mar 2025",
    preview: "Key Monastery at dawn. 14,000ft. Worth every breath of cold air.",
  },
  {
    id: "f2",
    initials: "NK",
    userBg: P.coralBg,
    userColor: P.coral,
    user: "neha_k_travels",
    dest: "Goa Beaches",
    date: "Feb 2025",
    preview:
      "Palolem Beach road trip — rented bikes and got completely lost. Perfect.",
  },
];

export default function TravelDiaryScreen() {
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
            marginBottom: 4,
          }}
        >
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>
              ✍️ Travel Diary
            </Text>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.6)" }}>
              3 entries · 3 trips documented
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/(app)/personal/write-diary")}
            style={{
              backgroundColor: P.coral,
              borderRadius: 8,
              paddingHorizontal: 10,
              paddingVertical: 5,
            }}
          >
            <Text style={{ fontSize: 10, fontWeight: "700", color: "#fff" }}>
              + Write
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      <ScrollView
        style={{ flex: 1, backgroundColor: P.cream }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ padding: 14 }}>
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: P.navy,
              marginBottom: 10,
            }}
          >
            My Entries
          </Text>
          {DIARY_ENTRIES.map((entry) => (
            <TouchableOpacity
              key={entry.id}
              onPress={() => router.push("/(app)/personal/write-diary")}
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
              {/* Hero */}
              <View
                style={{
                  height: 80,
                  backgroundColor: entry.heroBg,
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                }}
              >
                <Text style={{ fontSize: 40 }}>{entry.emoji}</Text>
                {entry.private && (
                  <View
                    style={{
                      position: "absolute",
                      top: 8,
                      right: 8,
                      backgroundColor: P.navy,
                      borderRadius: 6,
                      paddingHorizontal: 6,
                      paddingVertical: 2,
                    }}
                  >
                    <Text style={{ fontSize: 9, color: P.amber }}>
                      🔒 Private
                    </Text>
                  </View>
                )}
              </View>
              <View style={{ padding: 11 }}>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "700",
                    color: P.navy,
                    marginBottom: 2,
                  }}
                >
                  {entry.title}
                </Text>
                <Text style={{ fontSize: 10, color: P.muted, marginBottom: 5 }}>
                  📍 {entry.dest} · {entry.date}
                </Text>
                <Text
                  style={{
                    fontSize: 10,
                    color: P.text,
                    lineHeight: 15,
                    marginBottom: 8,
                  }}
                  numberOfLines={2}
                >
                  {entry.preview}
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <View style={{ flexDirection: "row", gap: 12 }}>
                    <Text style={{ fontSize: 10, color: P.muted }}>
                      📸 {entry.photos}
                    </Text>
                    {!entry.private && (
                      <Text style={{ fontSize: 10, color: P.muted }}>
                        👁 {entry.reads}
                      </Text>
                    )}
                    {!entry.private && (
                      <Text style={{ fontSize: 10, color: P.muted }}>
                        ❤️ {entry.likes}
                      </Text>
                    )}
                  </View>
                  <View style={{ flexDirection: "row", gap: 6 }}>
                    <TouchableOpacity
                      onPress={() => router.push("/(app)/personal/write-diary")}
                      style={{
                        backgroundColor: P.lilacBg,
                        borderRadius: 6,
                        paddingHorizontal: 8,
                        paddingVertical: 3,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 9,
                          color: P.lilac,
                          fontWeight: "600",
                        }}
                      >
                        ✏️ Edit
                      </Text>
                    </TouchableOpacity>
                    {!entry.private && (
                      <TouchableOpacity
                        style={{
                          backgroundColor: P.coralBg,
                          borderRadius: 6,
                          paddingHorizontal: 8,
                          paddingVertical: 3,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 9,
                            color: P.coral,
                            fontWeight: "600",
                          }}
                        >
                          ↗ Share
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))}

          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: P.navy,
              marginBottom: 10,
            }}
          >
            Friends' Diaries
          </Text>
          {FRIEND_ENTRIES.map((f) => (
            <View
              key={f.id}
              style={{
                backgroundColor: "#fff",
                borderWidth: 1.5,
                borderColor: P.border,
                borderRadius: 12,
                padding: 11,
                flexDirection: "row",
                gap: 10,
                marginBottom: 8,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: f.userBg,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "700",
                    color: f.userColor,
                  }}
                >
                  {f.initials}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{ fontSize: 11, fontWeight: "600", color: P.text }}
                >
                  {f.user} · {f.dest}
                </Text>
                <Text style={{ fontSize: 9, color: P.muted, marginBottom: 4 }}>
                  {f.date}
                </Text>
                <Text
                  style={{ fontSize: 10, color: P.muted, lineHeight: 15 }}
                  numberOfLines={2}
                >
                  {f.preview}
                </Text>
              </View>
            </View>
          ))}
        </View>
        <View style={{ height: 16 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
