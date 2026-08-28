import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCancelMyBookingMutation } from "@/store/apiSlice";
import { Icon } from "@/components/ui/Icon";
import { useFieldColors } from "./tokens";


export default function BookingCancellationScreen() {
  const C = useFieldColors();
  const { bookingId, listingName } = useLocalSearchParams<{ bookingId?: string; listingName?: string }>();
  const [cancelBooking, { isLoading: cancelling }] = useCancelMyBookingMutation();

  // "Confirm Cancel" had no handler, so the screen's whole purpose was inert
  // even though /bookings/:id/cancel already exists.
  const confirmCancel = () => {
    if (!bookingId) {
      Alert.alert("Booking not found", "Open this from the booking you want to cancel.");
      return;
    }
    Alert.alert(
      "Cancel booking",
      `Cancel ${listingName || "this booking"}? Your refund will be processed to the original payment method.`,
      [
        { text: "Keep booking", style: "cancel" },
        {
          text: "Cancel booking",
          style: "destructive",
          onPress: async () => {
            try {
              await cancelBooking({ id: bookingId }).unwrap();
              router.back();
            } catch (e: any) {
              Alert.alert("Couldn't cancel", e?.data?.error ?? "Please try again.");
            }
          },
        },
      ],
    );
  };

  // Colour-bearing constants live in the component so they follow the
  // active theme (they were module-level literals before).
  const REFUND_ROWS = [
    { key: "Total booking value", val: "₹4,500", color: C.text },
    { key: "Advance paid (25%)", val: "₹1,125", color: C.text },
    { key: "Cancellation policy", val: "8 days before trip", color: C.text },
    { key: "Your refund", val: "₹843 (75% of advance)", color: C.green },
    { key: "Platform fee (non-refundable)", val: "₹56 retained", color: C.red },
    { key: "Refund timeline", val: "5 business days · UPI", color: C.text },
  ];
  const CANCEL_WINDOWS = [
    { dot: C.green, label: "Cancel 15+ days before", val: "100% refund", valColor: C.green },
    { dot: C.amberDark, label: "Cancel 8–14 days before", val: "75% refund", valColor: C.amberDark },
    { dot: C.red, label: "Cancel 0–7 days before", val: "No refund", valColor: C.red },
    { dot: C.muted, label: "Weather cancellation", val: "Full refund", valColor: C.green },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor="#8B3A0F" />

      {/* Header */}
      <View
        style={{
          backgroundColor: "#8B3A0F",
          paddingHorizontal: 16,
          paddingVertical: 14,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Icon name="back" size={17} color="#FFFFFF" weight="bold" />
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
        style={{ flex: 1, backgroundColor: C.cream }}
        showsVerticalScrollIndicator={false}
      >
        {/* Refund summary card */}
        <View
          style={{
            margin: 14,
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: C.border,
            borderRadius: 14,
            overflow: "hidden",
          }}
        >
          {/* Card header */}
          <View
            style={{
              backgroundColor: C.redBg,
              padding: 12,
              borderBottomWidth: 1,
              borderBottomColor: "#F5C6C0",
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: "700", color: C.red }}>
              {[bookingId ? `Booking #${bookingId}` : "This booking", listingName].filter(Boolean).join(" · ")}
            </Text>
            <Text style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>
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
                  borderBottomColor: C.cream2,
                }}
              >
                <Text style={{ fontSize: 10, color: C.muted, flex: 1 }}>{row.key}</Text>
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
            color: C.muted,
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
            borderColor: C.border,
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
                borderBottomColor: C.cream2,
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
              <Text style={{ fontSize: 11, color: C.text, flex: 1 }}>{w.label}</Text>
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
            backgroundColor: C.amberLight,
            borderWidth: 1,
            borderColor: "#FFE082",
            borderRadius: 10,
            padding: 10,
            flexDirection: "row",
            gap: 8,
          }}
        >
          <Icon name="bulb" size={14} color={C.amberDark} weight="fill" />
          <Text style={{ fontSize: 10, color: C.amberDark, lineHeight: 15, flex: 1 }}>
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
          borderTopColor: C.border,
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
            borderColor: C.border,
            borderRadius: 10,
            padding: 12,
            alignItems: "center",
          }}
          activeOpacity={0.8}
        >
          <Text style={{ fontSize: 12, fontWeight: "600", color: C.text }}>
            Keep Booking
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={confirmCancel}
          disabled={cancelling}
          style={{
            flex: 1,
            backgroundColor: C.red,
            borderRadius: 10,
            padding: 12,
            alignItems: "center",
            flexDirection: "row",
            justifyContent: "center",
            gap: 7,
            opacity: cancelling ? 0.6 : 1,
          }}
          activeOpacity={0.85}
        >
          {cancelling && <ActivityIndicator size="small" color="#fff" />}
          <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>
            {cancelling ? "Cancelling…" : "Confirm Cancel · Get ₹843"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
