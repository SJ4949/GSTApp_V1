import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const STEPS = [
  {
    label: "Booking Confirmed",
    sub: "Payment received · Jun 10, 10:15 AM",
    done: true,
  },
  {
    label: "Host Acknowledged",
    sub: "Rajesh from Snow Peak Lodge · Jun 10, 11:02 AM",
    done: true,
  },
  {
    label: "Check-in Ready",
    sub: "Jun 14 from 12:00 PM · Room 204 assigned",
    done: true,
  },
  {
    label: "During Stay",
    sub: "Jun 14–20 · 6 nights",
    done: false,
    active: true,
  },
  { label: "Check-out & Review", sub: "Jun 20 by 11:00 AM", done: false },
];

export default function BookingStatusScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={P.green} />
      <View
        style={{
          backgroundColor: P.green,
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
            Booking Status
          </Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.65)" }}>
            Snow Peak Lodge · Jun 14–20
          </Text>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: P.cream }}
        showsVerticalScrollIndicator={false}
      >
        {/* Confirmation card */}
        <View
          style={{
            margin: 14,
            backgroundColor: P.greenBg,
            borderWidth: 1.5,
            borderColor: "#B8E0CF",
            borderRadius: 14,
            padding: 14,
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 40, marginBottom: 6 }}>🎉</Text>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "800",
              color: P.green,
              marginBottom: 3,
            }}
          >
            Booking Confirmed!
          </Text>
          <Text
            style={{
              fontSize: 11,
              color: P.text,
              textAlign: "center",
              lineHeight: 18,
            }}
          >
            Snow Peak Lodge · Deluxe Room · Jun 14–20{"\n"}6 nights · Breakfast
            + Dinner · Airport transfer
          </Text>
          <View
            style={{
              backgroundColor: "#fff",
              borderRadius: 10,
              paddingHorizontal: 16,
              paddingVertical: 8,
              marginTop: 10,
            }}
          >
            <Text style={{ fontSize: 9, color: P.muted, textAlign: "center" }}>
              Booking ID
            </Text>
            <Text
              style={{
                fontSize: 16,
                fontWeight: "900",
                color: P.navy,
                letterSpacing: 2,
              }}
            >
              GSD-MNL-7842
            </Text>
          </View>
        </View>

        {/* Timeline */}
        <View style={{ marginHorizontal: 14, marginBottom: 12 }}>
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: P.navy,
              marginBottom: 10,
            }}
          >
            Timeline
          </Text>
          {STEPS.map((step, i) => (
            <View
              key={i}
              style={{
                flexDirection: "row",
                gap: 10,
                marginBottom: i < STEPS.length - 1 ? 4 : 0,
              }}
            >
              {/* Dot + line */}
              <View style={{ alignItems: "center", width: 20 }}>
                <View
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 10,
                    backgroundColor: step.done
                      ? P.green
                      : (step as any).active
                        ? P.coral
                        : P.cream2,
                    borderWidth: 2,
                    borderColor: step.done
                      ? P.green
                      : (step as any).active
                        ? P.coral
                        : P.border,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {step.done && (
                    <Text style={{ fontSize: 10, color: "#fff" }}>✓</Text>
                  )}
                  {(step as any).active && (
                    <View
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: P.coral,
                      }}
                    />
                  )}
                </View>
                {i < STEPS.length - 1 && (
                  <View
                    style={{
                      width: 2,
                      flex: 1,
                      backgroundColor: step.done ? P.green : P.cream2,
                      minHeight: 20,
                    }}
                  />
                )}
              </View>
              {/* Content */}
              <View style={{ flex: 1, paddingBottom: 14 }}>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "600",
                    color: step.done
                      ? P.text
                      : (step as any).active
                        ? P.coral
                        : P.muted,
                  }}
                >
                  {step.label}
                </Text>
                <Text style={{ fontSize: 10, color: P.muted, marginTop: 2 }}>
                  {step.sub}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Host contact */}
        <View
          style={{
            marginHorizontal: 14,
            marginBottom: 12,
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: P.border,
            borderRadius: 14,
            padding: 12,
          }}
        >
          <Text
            style={{
              fontSize: 11,
              fontWeight: "700",
              color: P.navy,
              marginBottom: 8,
            }}
          >
            Your Host
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: P.amberMid,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 20 }}>🏡</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, fontWeight: "600", color: P.text }}>
                Rajesh · Snow Peak Lodge
              </Text>
              <Text style={{ fontSize: 10, color: P.muted }}>
                Old Manali · ★ 4.8
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push("/(app)/personal/booking-chat")}
              style={{
                backgroundColor: P.amberMid,
                borderRadius: 8,
                paddingHorizontal: 10,
                paddingVertical: 6,
              }}
            >
              <Text
                style={{ fontSize: 10, fontWeight: "600", color: P.amberDark }}
              >
                💬 Chat
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Actions */}
        <View style={{ marginHorizontal: 14, marginBottom: 20, gap: 8 }}>
          <TouchableOpacity
            onPress={() => router.push("/(app)/personal/post-trip-review")}
            style={{
              backgroundColor: P.coral,
              borderRadius: 12,
              padding: 12,
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>
              ⭐ Leave a Review
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => router.push("/(app)/personal/booking-cancellation")}
            style={{
              backgroundColor: P.redBg,
              borderRadius: 12,
              padding: 12,
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: "600", color: P.red }}>
              Cancel Booking
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
