import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

type PayType = "full" | "advance25" | "advance50";
type PayWith = "upi" | "card" | "netbank" | "paytm";

const PAY_TYPES: { id: PayType; title: string; sub: string; badge?: string }[] = [
  { id: "full",      title: "Pay 100% now (direct to business)", sub: "₹28,800 · Booking auto-confirmed instantly" },
  { id: "advance25", title: "Advance 25% via platform", sub: "Pay ₹7,200 now · ₹21,600 on arrival · 24h to pay", badge: "🛡️ Secured" },
  { id: "advance50", title: "Advance 50% via platform", sub: "Pay ₹14,400 now · ₹14,400 on arrival · 24h to pay", badge: "🛡️ Best protection" },
];

const PAY_WITH: { id: PayWith; emoji: string; label: string }[] = [
  { id: "upi",     emoji: "📱", label: "UPI" },
  { id: "card",    emoji: "💳", label: "Card" },
  { id: "netbank", emoji: "🏦", label: "Net Banking" },
  { id: "paytm",   emoji: "📲", label: "Paytm" },
];

// Read-only booking rows — no edit links
const BOOKING_ROWS = [
  { key: "Property",        val: "Snow Peak Lodge" },
  { key: "Room type",       val: "Deluxe Room" },
  { key: "Check-in",        val: "Jun 14, 2025 · 2:00 PM" },
  { key: "Check-out",       val: "Jun 20, 2025 · 11:00 AM" },
  { key: "Guests",          val: "2 adults" },
  { key: "Meals",           val: "Breakfast + Dinner ✓" },
  { key: "Negotiated rate", val: "₹4,800/night" },
];

export default function BookingPaymentScreen() {
  const [payType, setPayType] = useState<PayType>("full");
  const [payWith, setPayWith] = useState<PayWith>("upi");

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={P.navy} />

      {/* Header */}
      <View style={{ backgroundColor: "#fff", paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 10, borderBottomWidth: 1, borderBottomColor: P.border }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ fontSize: 20, color: P.navy }}>←</Text>
        </TouchableOpacity>
        <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: P.amberMid, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontSize: 20 }}>🏡</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: "700", color: P.navy }}>Review & Confirm Booking</Text>
          <Text style={{ fontSize: 10, color: P.muted }}>Snow Peak Lodge · Review details then pay</Text>
        </View>
      </View>

      <ScrollView style={{ flex: 1, backgroundColor: P.cream }} showsVerticalScrollIndicator={false}>

        {/* Booking summary — read-only, no edits */}
        <View style={{ margin: 14, backgroundColor: "#fff", borderWidth: 1.5, borderColor: P.border, borderRadius: 14, overflow: "hidden" }}>
          <View style={{ padding: 11, borderBottomWidth: 1, borderBottomColor: P.cream2 }}>
            <Text style={{ fontSize: 11, fontWeight: "700", color: P.navy }}>Booking Details</Text>
            <Text style={{ fontSize: 9, color: P.muted, marginTop: 2 }}>Details are locked — negotiated and confirmed in chat</Text>
          </View>
          <View style={{ padding: 12 }}>
            {BOOKING_ROWS.map((row, i) => (
              <View
                key={row.key}
                style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 5, borderBottomWidth: i < BOOKING_ROWS.length - 1 ? 1 : 0, borderBottomColor: P.cream2 }}
              >
                <Text style={{ fontSize: 10, color: P.muted, flex: 1 }}>{row.key}</Text>
                <Text style={{ fontSize: 10, fontWeight: row.key === "Negotiated rate" ? "700" : "600", color: row.key === "Negotiated rate" ? P.navy : P.text, textAlign: "right", flex: 2 }}>
                  {row.val}
                </Text>
              </View>
            ))}
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: 9, marginTop: 4, borderTopWidth: 1.5, borderTopColor: P.border }}>
              <Text style={{ fontSize: 12, fontWeight: "700", color: P.navy }}>Total</Text>
              <Text style={{ fontSize: 16, fontWeight: "800", color: P.coral }}>₹28,800</Text>
            </View>
          </View>
        </View>

        {/* Payment type */}
        <View style={{ marginHorizontal: 14, marginBottom: 4 }}>
          <Text style={{ fontSize: 11, fontWeight: "700", color: P.muted, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>
            Payment type
          </Text>
          {PAY_TYPES.map((pt) => {
            const sel = payType === pt.id;
            return (
              <TouchableOpacity key={pt.id} onPress={() => setPayType(pt.id)}
                style={{ flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderWidth: 1.5, borderColor: sel ? P.coral : P.border, borderRadius: 12, padding: 12, marginBottom: 8, gap: 10 }}
                activeOpacity={0.8}
              >
                <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: sel ? P.coral : P.border, alignItems: "center", justifyContent: "center" }}>
                  {sel && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: P.coral }} />}
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 2 }}>
                    <Text style={{ fontSize: 11, fontWeight: "600", color: P.text, flex: 1 }}>{pt.title}</Text>
                    {pt.badge && (
                      <View style={{ backgroundColor: P.greenBg, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>
                        <Text style={{ fontSize: 8, color: P.green, fontWeight: "700" }}>{pt.badge}</Text>
                      </View>
                    )}
                  </View>
                  <Text style={{ fontSize: 10, color: P.muted }}>{pt.sub}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Timing alert */}
        <View style={{ marginHorizontal: 14, marginBottom: 8, backgroundColor: "#FFF9E6", borderWidth: 1, borderColor: "#FFE082", borderRadius: 10, padding: 10, flexDirection: "row", gap: 8 }}>
          <Text style={{ fontSize: 14 }}>⏱️</Text>
          <Text style={{ fontSize: 10, color: P.amberDark, lineHeight: 15, flex: 1 }}>
            <Text style={{ fontWeight: "700" }}>Payment window: </Text>
            You have 24 hours to complete payment after confirming. If your travel date is within 24 hours, payment must be completed within 2 hours — else booking is auto-cancelled.
          </Text>
        </View>

        {/* What happens next */}
        <View style={{ marginHorizontal: 14, marginBottom: 8, backgroundColor: P.blueBg, borderWidth: 1, borderColor: "#BBDEFB", borderRadius: 10, padding: 10, flexDirection: "row", gap: 8 }}>
          <Text style={{ fontSize: 14 }}>🔔</Text>
          <Text style={{ fontSize: 10, color: P.blue, lineHeight: 15, flex: 1 }}>
            <Text style={{ fontWeight: "700" }}>What happens next: </Text>
            Business gets a notification. They confirm within 24h. You'll be notified once confirmed. 100% pay bookings are auto-confirmed.
          </Text>
        </View>

        {/* Pay with */}
        <View style={{ marginHorizontal: 14, marginBottom: 16 }}>
          <Text style={{ fontSize: 11, fontWeight: "700", color: P.muted, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>Pay with</Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {PAY_WITH.map((pw) => {
              const sel = payWith === pw.id;
              return (
                <TouchableOpacity key={pw.id} onPress={() => setPayWith(pw.id)}
                  style={{ flex: 1, backgroundColor: sel ? P.coralBg : P.cream2, borderWidth: 1.5, borderColor: sel ? P.coral : P.border, borderRadius: 10, paddingVertical: 8, alignItems: "center", gap: 2 }}
                  activeOpacity={0.8}
                >
                  <Text style={{ fontSize: 18 }}>{pw.emoji}</Text>
                  <Text style={{ fontSize: 9, fontWeight: sel ? "700" : "400", color: sel ? P.coral : P.muted }}>{pw.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Pay button */}
      <View style={{ padding: 14, borderTopWidth: 1, borderTopColor: P.border, backgroundColor: "#fff" }}>
        <TouchableOpacity
          onPress={() => router.push("/(app)/personal/booking-status")}
          style={{ backgroundColor: P.coral, borderRadius: 12, padding: 14, alignItems: "center" }}
          activeOpacity={0.85}
        >
          <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>Confirm & Pay ₹28,800 🎉</Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.75)", marginTop: 2 }}>{payWith.toUpperCase()} · Instant confirmation</Text>
        </TouchableOpacity>
        <Text style={{ textAlign: "center", fontSize: 9, color: P.muted, marginTop: 8 }}>
          Booking details cannot be changed after payment is confirmed
        </Text>
      </View>
    </SafeAreaView>
  );
}
