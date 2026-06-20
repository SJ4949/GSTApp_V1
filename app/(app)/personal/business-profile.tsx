import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const PKGS = [
  {
    id: "p1",
    label: "Standard Room",
    sub: "2 guests · Breakfast included",
    price: "₹3,500",
    popular: false,
  },
  {
    id: "p2",
    label: "Deluxe Room",
    sub: "2 guests · All meals included · Best seller",
    price: "₹5,200",
    popular: true,
  },
  {
    id: "p3",
    label: "Budget Room",
    sub: "Shared facilities · Breakfast",
    price: "₹1,800",
    popular: false,
  },
];

const REVIEWS = [
  {
    initials: "AS",
    bg: P.coralBg,
    color: P.coral,
    name: "arjun_s",
    rating: 5,
    text: "Incredible views and warm staff! Worth every penny.",
    date: "May 2025",
  },
  {
    initials: "NK",
    bg: P.lilacBg,
    color: P.lilac,
    name: "neha_k_travels",
    rating: 4,
    text: "Good location, food was excellent. Can be noisy.",
    date: "Apr 2025",
  },
];

const STATS = [
  { val: "★ 4.8", label: "Rating" },
  { val: "234", label: "Bookings" },
  { val: "98%", label: "Response" },
  { val: "4.2m", label: "Avg reply" },
];

const Q_CHIPS = [
  "Is breakfast included?",
  "Cancellation policy?",
  "Group discounts?",
  "Airport pickup?",
];

export default function BusinessProfileScreen() {
  const [selectedPkg, setSelectedPkg] = useState<string | null>(null);
  const [showReviews, setShowReviews] = useState(false);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor="#1a3a5c" />

      {/* Hero */}
      <View
        style={{
          height: 130,
          backgroundColor: "#1a3a5c",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        <View
          style={{
            position: "absolute",
            inset: 0,
            bottom: 0,
            top: 0,
            left: 0,
            right: 0,
            backgroundColor: "rgba(0,0,0,0)",
          }}
        />
        <Text style={{ fontSize: 44 }}>🏡</Text>
        <View
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 60,
            backgroundColor: "rgba(0,0,0,0.35)",
          }}
        />
        <View
          style={{
            position: "absolute",
            top: 14,
            left: 14,
          }}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: "rgba(0,0,0,0.4)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 18, color: "#fff" }}>←</Text>
          </TouchableOpacity>
        </View>
        <View
          style={{
            position: "absolute",
            top: 14,
            right: 14,
          }}
        >
          <TouchableOpacity
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: "rgba(255,255,255,0.2)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 16 }}>🤍</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {/* Profile info */}
        <View style={{ padding: 14, paddingBottom: 8 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "flex-start",
              justifyContent: "space-between",
              marginBottom: 6,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "700",
                  color: P.navy,
                  marginBottom: 2,
                }}
              >
                Snow Peak Lodge
              </Text>
              <Text style={{ fontSize: 11, color: P.muted }}>
                🏡 Hotel & Homestay · Manali, HP
              </Text>
            </View>
            <View
              style={{
                backgroundColor: P.greenBg,
                borderWidth: 1,
                borderColor: "#B8E0CF",
                borderRadius: 6,
                paddingHorizontal: 8,
                paddingVertical: 3,
              }}
            >
              <Text style={{ fontSize: 9, color: P.green, fontWeight: "700" }}>
                ✓ Verified
              </Text>
            </View>
          </View>

          {/* Stats row */}
          <View
            style={{
              flexDirection: "row",
              gap: 0,
              marginBottom: 10,
            }}
          >
            {STATS.map((s, i) => (
              <View
                key={s.label}
                style={{
                  flex: 1,
                  alignItems: "center",
                  borderRightWidth: i < STATS.length - 1 ? 1 : 0,
                  borderRightColor: P.border,
                  paddingVertical: 4,
                }}
              >
                <Text
                  style={{ fontSize: 14, fontWeight: "700", color: P.navy }}
                >
                  {s.val}
                </Text>
                <Text style={{ fontSize: 9, color: P.muted }}>{s.label}</Text>
              </View>
            ))}
          </View>

          <Text
            style={{
              fontSize: 11,
              color: P.text,
              lineHeight: 17,
              marginBottom: 10,
            }}
          >
            Cozy mountain homestay nestled in the Kullu Valley with stunning
            views of snow-capped peaks. Family-run since 2014. Known for warm
            hospitality and home-cooked Himachali meals.
          </Text>

          {/* Amenity chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 4 }}
          >
            <View style={{ flexDirection: "row", gap: 6 }}>
              {["📶 WiFi", "🍳 Meals incl.", "🏔️ Mountain view", "🔥 Bonfire", "🚗 Pickup"].map(
                (c) => (
                  <View
                    key={c}
                    style={{
                      backgroundColor: P.cream2,
                      borderRadius: 20,
                      paddingHorizontal: 9,
                      paddingVertical: 4,
                    }}
                  >
                    <Text style={{ fontSize: 10, color: P.muted }}>{c}</Text>
                  </View>
                )
              )}
            </View>
          </ScrollView>
        </View>

        {/* Packages */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 14,
            paddingVertical: 6,
            borderTopWidth: 1,
            borderTopColor: P.cream2,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "700", color: P.navy }}>
            Packages
          </Text>
        </View>
        <View style={{ paddingHorizontal: 14, paddingBottom: 6 }}>
          {PKGS.map((pkg) => {
            const isSelected = selectedPkg === pkg.id;
            return (
              <TouchableOpacity
                key={pkg.id}
                onPress={() => setSelectedPkg(isSelected ? null : pkg.id)}
                activeOpacity={0.8}
                style={{
                  backgroundColor: isSelected ? P.amberLight : "#fff",
                  borderWidth: 1.5,
                  borderColor: isSelected
                    ? P.amber
                    : pkg.popular
                    ? P.amber
                    : P.border,
                  borderRadius: 12,
                  padding: 11,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 8,
                }}
              >
                {pkg.popular && (
                  <View
                    style={{
                      position: "absolute",
                      top: -8,
                      left: 10,
                      backgroundColor: P.amber,
                      borderRadius: 20,
                      paddingHorizontal: 8,
                      paddingVertical: 2,
                    }}
                  >
                    <Text
                      style={{ fontSize: 8, color: "#fff", fontWeight: "700" }}
                    >
                      POPULAR
                    </Text>
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ fontSize: 11, fontWeight: "600", color: P.text }}
                  >
                    {pkg.label}
                  </Text>
                  <Text style={{ fontSize: 10, color: P.muted, marginTop: 1 }}>
                    {pkg.sub}
                  </Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "700",
                      color: P.amber,
                    }}
                  >
                    {pkg.price}
                  </Text>
                  <Text style={{ fontSize: 9, color: P.muted }}>per night</Text>
                </View>
                {isSelected && (
                  <View
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 10,
                      backgroundColor: P.amber,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text style={{ fontSize: 11, color: "#fff" }}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Questions to ask */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 14,
            paddingVertical: 6,
            borderTopWidth: 1,
            borderTopColor: P.cream2,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "700", color: P.navy }}>
            🤖 Questions to ask
          </Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ paddingHorizontal: 14, marginBottom: 10 }}
        >
          <View style={{ flexDirection: "row", gap: 6, paddingBottom: 4 }}>
            {Q_CHIPS.map((q) => (
              <View
                key={q}
                style={{
                  backgroundColor: P.cream2,
                  borderRadius: 20,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderWidth: 1,
                  borderColor: P.border,
                }}
              >
                <Text style={{ fontSize: 10, color: P.muted }}>{q}</Text>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Reviews (collapsible) */}
        <TouchableOpacity
          onPress={() => setShowReviews((v) => !v)}
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderTopWidth: 1,
            borderTopColor: P.cream2,
          }}
          activeOpacity={0.7}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: P.navy,
              flex: 1,
            }}
          >
            Reviews (127)
          </Text>
          <Text style={{ fontSize: 12, color: P.muted }}>
            {showReviews ? "▲" : "▼"}
          </Text>
        </TouchableOpacity>
        {showReviews && (
          <View style={{ paddingHorizontal: 14, paddingBottom: 6 }}>
            {REVIEWS.map((rev) => (
              <View
                key={rev.name}
                style={{
                  backgroundColor: "#fff",
                  borderWidth: 1.5,
                  borderColor: P.border,
                  borderRadius: 12,
                  padding: 11,
                  marginBottom: 8,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 5,
                  }}
                >
                  <View
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 14,
                      backgroundColor: rev.bg,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 10,
                        fontWeight: "700",
                        color: rev.color,
                      }}
                    >
                      {rev.initials}
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontSize: 10,
                      fontWeight: "600",
                      color: P.text,
                      flex: 1,
                    }}
                  >
                    {rev.name}
                  </Text>
                  <Text style={{ fontSize: 10, color: P.amber }}>
                    {"★".repeat(rev.rating)}
                  </Text>
                  <Text style={{ fontSize: 9, color: P.muted }}>{rev.date}</Text>
                </View>
                <Text style={{ fontSize: 10, color: P.muted, lineHeight: 15 }}>
                  {rev.text}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Dual CTA */}
        <View
          style={{
            flexDirection: "row",
            gap: 8,
            padding: 14,
            paddingTop: 8,
            borderTopWidth: 1,
            borderTopColor: P.cream2,
          }}
        >
          <TouchableOpacity
            onPress={() => setShowReviews(true)}
            style={{
              flex: 1,
              borderWidth: 1.5,
              borderColor: P.border,
              borderRadius: 12,
              padding: 11,
              alignItems: "center",
            }}
            activeOpacity={0.8}
          >
            <Text style={{ fontSize: 11, fontWeight: "600", color: P.navy }}>
              📋 View reviews
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push("/(app)/personal/booking-chat")}
            style={{
              flex: 1,
              backgroundColor: P.coral,
              borderRadius: 12,
              padding: 11,
              alignItems: "center",
            }}
            activeOpacity={0.85}
          >
            <Text style={{ fontSize: 11, fontWeight: "700", color: "#fff" }}>
              💬 Chat & Book →
            </Text>
          </TouchableOpacity>
        </View>
        <View style={{ height: 16 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
