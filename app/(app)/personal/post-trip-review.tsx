import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const STAR_LABELS: Record<number, string> = {
  1: "Poor 😕",
  2: "Below average 😐",
  3: "Okay 😊",
  4: "Really good! 😄",
  5: "Exceptional! 🌟",
};

const CATS = [
  { key: "Cleanliness", default: 4.5 },
  { key: "Staff", default: 5 },
  { key: "Value", default: 4 },
  { key: "Location", default: 4.5 },
];

export default function PostTripReviewScreen() {
  const [stars, setStars] = useState(4);
  const [catScores, setCatScores] = useState<Record<string, number>>(
    Object.fromEntries(CATS.map((c) => [c.key, c.default]))
  );
  const [photoAdded, setPhotoAdded] = useState(false);

  const setCat = (key: string, val: number) =>
    setCatScores((prev) => ({ ...prev, [key]: val }));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={P.coral} />

      {/* Header */}
      <View
        style={{
          backgroundColor: P.coral,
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
        <View>
          <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>
            Leave a Review
          </Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.7)" }}>
            Trip completed · Jun 14–20
          </Text>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: P.cream }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        {/* Trip complete badge */}
        <View
          style={{
            margin: 14,
            marginBottom: 10,
            backgroundColor: P.greenBg,
            borderWidth: 1.5,
            borderColor: "#B8E0CF",
            borderRadius: 14,
            padding: 14,
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 32, marginBottom: 6 }}>🎉</Text>
          <Text
            style={{
              fontSize: 15,
              fontWeight: "700",
              color: P.green,
              marginBottom: 3,
            }}
          >
            Trip Complete!
          </Text>
          <Text style={{ fontSize: 11, color: P.muted }}>
            Manali · Jun 14–20, 2025 · 6 days
          </Text>
        </View>

        <View style={{ paddingHorizontal: 14 }}>
          {/* Section label */}
          <Text
            style={{
              fontSize: 10,
              fontWeight: "700",
              color: P.muted,
              textTransform: "uppercase",
              letterSpacing: 0.5,
              paddingVertical: 8,
              borderTopWidth: 1,
              borderTopColor: P.border,
              marginBottom: 2,
            }}
          >
            Rate your experience with Snow Peak Lodge
          </Text>

          {/* Overall stars */}
          <View style={{ alignItems: "center", marginBottom: 14 }}>
            <View style={{ flexDirection: "row", gap: 8, marginBottom: 6 }}>
              {[1, 2, 3, 4, 5].map((s) => (
                <TouchableOpacity key={s} onPress={() => setStars(s)}>
                  <Text
                    style={{
                      fontSize: 36,
                      color: s <= stars ? "#F5A623" : "#D8D0C8",
                      opacity: s <= stars ? 1 : 0.4,
                    }}
                  >
                    ⭐
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {stars > 0 && (
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "500",
                  color: P.navy,
                }}
              >
                {stars} stars — {STAR_LABELS[stars]}
              </Text>
            )}
          </View>

          {/* Category ratings — progress bar style */}
          <View
            style={{
              gap: 10,
              marginBottom: 14,
            }}
          >
            {CATS.map((cat) => {
              const score = catScores[cat.key];
              const pct = (score / 5) * 100;
              return (
                <View
                  key={cat.key}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <Text
                    style={{ fontSize: 11, color: P.text, width: 80 }}
                  >
                    {cat.key}
                  </Text>
                  {/* Tappable bar segments */}
                  <View style={{ flex: 1, flexDirection: "row", gap: 2 }}>
                    {[1, 2, 3, 4, 5].map((seg) => (
                      <TouchableOpacity
                        key={seg}
                        onPress={() =>
                          setCat(
                            cat.key,
                            seg === Math.ceil(score) && score % 1 !== 0
                              ? seg - 0.5
                              : seg
                          )
                        }
                        style={{
                          flex: 1,
                          height: 5,
                          borderRadius: 20,
                          backgroundColor:
                            seg <= score ? P.amber : P.border,
                        }}
                      />
                    ))}
                  </View>
                  <Text
                    style={{
                      fontSize: 10,
                      fontWeight: "600",
                      color: P.navy,
                      width: 24,
                      textAlign: "right",
                    }}
                  >
                    {score % 1 === 0 ? score : score.toFixed(1)}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Written review */}
          <View style={{ marginBottom: 12 }}>
            <Text
              style={{
                fontSize: 11,
                fontWeight: "600",
                color: P.navy,
                marginBottom: 6,
              }}
            >
              Your experience
            </Text>
            <View
              style={{
                backgroundColor: "#fff",
                borderWidth: 1.5,
                borderColor: P.border,
                borderRadius: 12,
                padding: 12,
                minHeight: 80,
              }}
            >
              <Text style={{ fontSize: 11, color: P.text, lineHeight: 17 }}>
                Beautiful mountain location, warm and welcoming hosts. Food was
                delicious — the Himachali dal absolutely worth it. Views from
                the balcony were breathtaking 🏔️
              </Text>
            </View>
            <Text
              style={{
                fontSize: 9,
                color: P.muted,
                marginTop: 4,
                textAlign: "right",
              }}
            >
              218 / 500
            </Text>
          </View>

          {/* Photo upload */}
          <View style={{ marginBottom: 16 }}>
            <Text
              style={{
                fontSize: 11,
                fontWeight: "600",
                color: P.navy,
                marginBottom: 6,
              }}
            >
              Add trip photos{" "}
              <Text style={{ fontSize: 9, color: P.muted, fontWeight: "400" }}>
                (optional)
              </Text>
            </Text>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {/* Existing photo thumbnail */}
              <View
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: 8,
                  backgroundColor: "#1a3a5c",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 22 }}>🏔️</Text>
              </View>
              {/* Add more */}
              {!photoAdded ? (
                <TouchableOpacity
                  onPress={() => setPhotoAdded(true)}
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 8,
                    borderWidth: 1.5,
                    borderColor: P.border,
                    borderStyle: "dashed",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 2,
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={{ fontSize: 18, color: P.muted }}>+</Text>
                  <Text style={{ fontSize: 8, color: P.muted }}>Add</Text>
                </TouchableOpacity>
              ) : (
                <View
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 8,
                    backgroundColor: P.greenBg,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ fontSize: 22 }}>🌄</Text>
                </View>
              )}
            </View>
          </View>

          {/* Submit */}
          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              backgroundColor: P.coral,
              borderRadius: 12,
              padding: 13,
              alignItems: "center",
            }}
            activeOpacity={0.85}
          >
            <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>
              Submit Review 🌟
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
