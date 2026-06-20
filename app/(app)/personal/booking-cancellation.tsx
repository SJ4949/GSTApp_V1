import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const REFUND_ROWS = [
  { key: "Total booking value", val: "₹4,500", color: P.text },
  { key: "Advance paid (25%)", val: "₹1,125", color: P.text },
  { key: "Cancellation policy", val: "8 days before trip", color: P.text },
  { key: "Your refund", val: "₹843 (75% of advance)", color: P.green },
  { key: "Platform fee (non-refundable)", val: "₹56 retained", color: P.red },
  { key: "Refund timeline", val: "5 business days · UPI", color: P.text },
];

const CANCEL_WINDOWS = [
  { dot: P.green, label: "Cancel 15+ days before", val: "100% refund", valColor: P.green },
  { dot: P.amberDark, label: "Cancel 8–14 days before", val: "75% refund", valColor: P.amberDark },
  { dot: P.red, label: "Cancel 0–7 days before", val: "No refund", valColor: P.red },
  { dot: P.muted, label: "Weather cancellation", val: "Full refund", valColor: P.green },
];

export default function BookingCancellationScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor="#8B3A0F" />

      {/* Header */}
      <View
        style={{
          background: undefined,
          backgroundColor: "#8B3A0F",
          paddingHorizontal: 16,
          paddingVertical: 14,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: 15, fontWeight: "700", color: "#fff" }}>
            Cancel Booking
          </Text>
        </View>
        <Text style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", marginLeft: 30 }}>
          Review refund before confirming
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: P.cream }}
        showsVerticalScrollIndicator={false}
      >
        {/* Refund summary card */}
        <View
          style={{
            margin: 14,
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: P.border,
            borderRadius: 14,
            overflow: "hidden",
          }}
        >
          {/* Card header */}
          <View
            style={{
              backgroundColor: P.redBg,
              padding: 12,
              borderBottomWidth: 1,
              borderBottomColor: "#F5C6C0",
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: "700", color: P.red }}>
              Booking #TRK-7821 · Kedarkantha Trek
            </Text>
            <Text style={{ fontSize: 10, color: P.muted, marginTop: 2 }}>
              Trek date: Dec 20 · Cancelling today: Dec 12
            </Text>
          </View>

          {/* Rows */}
          <View style={{ padding: 12 }}>
            {REFUND_ROWS.map((row, i) => (
              <View
                key={row.key}
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingVertical: 6,
                  borderBottomWidth: i < REFUND_ROWS.length - 1 ? 1 : 0,
                  borderBottomColor: P.cream2,
                }}
              >
                <Text style={{ fontSize: 10, color: P.muted, flex: 1 }}>{row.key}</Text>
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: "700",
                    color: row.color,
                    textAlign: "right",
                    flex: 1,
                  }}
                >
                  {row.val}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Section divider */}
        <Text
          style={{
            fontSize: 10,
            fontWeight: "700",
            color: P.muted,
            textTransform: "uppercase",
            letterSpacing: 0.6,
            marginHorizontal: 16,
            marginBottom: 8,
          }}
        >
          Cancellation window guide
        </Text>

        {/* Policy timeline card */}
        <View
          style={{
            marginHorizontal: 14,
            marginBottom: 10,
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: P.border,
            borderRadius: 14,
            padding: 12,
          }}
        >
          {CANCEL_WINDOWS.map((w, i) => (
            <View
              key={i}
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingVertical: 7,
                borderBottomWidth: i < CANCEL_WINDOWS.length - 1 ? 1 : 0,
                borderBottomColor: P.cream2,
                gap: 10,
              }}
            >
              <View
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  backgroundColor: w.dot,
                }}
              />
              <Text style={{ fontSize: 11, color: P.text, flex: 1 }}>{w.label}</Text>
              <Text style={{ fontSize: 11, fontWeight: "700", color: w.valColor }}>
                {w.val}
              </Text>
            </View>
          ))}
        </View>

        {/* Amber tip alert */}
        <View
          style={{
            marginHorizontal: 14,
            marginBottom: 16,
            backgroundColor: P.amberLight,
            borderWidth: 1,
            borderColor: "#FFE082",
            borderRadius: 10,
            padding: 10,
            flexDirection: "row",
            gap: 8,
          }}
        >
          <Text style={{ fontSize: 14 }}>💡</Text>
          <Text style={{ fontSize: 10, color: P.amberDark, lineHeight: 15, flex: 1 }}>
            You&apos;re cancelling in the{" "}
            <Text style={{ fontWeight: "700" }}>75% refund window.</Text> Waiting until
            Dec 13 or later will forfeit the entire advance payment.
          </Text>
        </View>
      </ScrollView>

      {/* Bottom action buttons */}
      <View
        style={{
          padding: 14,
          borderTopWidth: 1,
          borderTopColor: P.border,
          backgroundColor: "#fff",
          flexDirection: "row",
          gap: 10,
        }}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={{
            flex: 1,
            borderWidth: 1.5,
            borderColor: P.border,
            borderRadius: 10,
            padding: 12,
            alignItems: "center",
          }}
          activeOpacity={0.8}
        >
          <Text style={{ fontSize: 12, fontWeight: "600", color: P.text }}>
            Keep Booking
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            flex: 1,
            backgroundColor: P.red,
            borderRadius: 10,
            padding: 12,
            alignItems: "center",
          }}
          activeOpacity={0.85}
        >
          <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>
            Confirm Cancel · Get ₹843
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
