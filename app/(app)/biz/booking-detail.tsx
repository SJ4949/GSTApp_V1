import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { C } from "../dashboard/tokens";

const BOOKING = {
  id: "GST-28834",
  guestName: "Rahul Sharma",
  initials: "RS",
  listing: "Spiti Valley Trek",
  dates: "Jun 14 – Jun 20, 2025",
  duration: "7 nights",
  guests: "2 adults",
  gross: "₹8,400",
  platformFee: "– ₹252",
  tds: "– ₹84",
  youReceive: "₹8,064",
  advance: "25% (₹2,100)",
  specialReq: "Vegetarian meals only",
  status: "pending",
  timeLeft: "14h 22m",
};

const STATUS_STEPS = [
  { label: "Payment\nReceived", state: "done" },
  { label: "Awaiting\nConfirm", state: "active" },
  { label: "Confirmed", state: "todo" },
  { label: "Completed", state: "todo" },
];

const DECLINE_REASONS = [
  "Dates no longer available",
  "Capacity full (group too large)",
  "Guest requirements cannot be met",
  "Listing under maintenance",
  "Other (specify below)",
];

export default function BookingDetailScreen() {
  const router = useRouter();
  const [showDecline, setShowDecline] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [declineReason, setDeclineReason] = useState(0);
  const [declineNote, setDeclineNote] = useState("");

  function handleConfirmBooking() {
    setShowConfirm(false);
    Alert.alert(
      "Booking Confirmed! 🎉",
      "Rahul has been notified. Dates are blocked in your calendar.",
      [{ text: "OK", onPress: () => router.back() }],
    );
  }

  function handleDeclineBooking() {
    setShowDecline(false);
    Alert.alert(
      "Booking Declined",
      "Rahul has been notified and a full refund has been initiated.",
      [{ text: "OK", onPress: () => router.back() }],
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.navy }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={C.navy} />
      <ScrollView
        style={{ flex: 1, backgroundColor: C.cream }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View
          style={{
            backgroundColor: C.navy,
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: 18,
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
            <TouchableOpacity
              onPress={() => router.back()}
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
            </TouchableOpacity>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)" }}>
              Booking #{BOOKING.id}
            </Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <View
              style={{
                width: 46,
                height: 46,
                borderRadius: 23,
                backgroundColor: C.greenBg,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 16, fontWeight: "600", color: C.green }}>
                {BOOKING.initials}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 17, fontWeight: "700", color: "#fff" }}>
                {BOOKING.guestName}
              </Text>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)" }}>
                {BOOKING.listing} · {BOOKING.guests}
              </Text>
            </View>
            <View
              style={{
                backgroundColor: C.amberMid,
                borderRadius: 20,
                paddingHorizontal: 8,
                paddingVertical: 3,
              }}
            >
              <Text
                style={{ fontSize: 9, fontWeight: "600", color: C.amberDark }}
              >
                Pending
              </Text>
            </View>
          </View>
        </View>

        {/* Status timeline */}
        <View
          style={{
            backgroundColor: "#fff",
            borderBottomWidth: 1,
            borderBottomColor: C.border,
            paddingHorizontal: 16,
            paddingVertical: 10,
          }}
        >
          <Text
            style={{
              fontSize: 9,
              fontWeight: "600",
              color: C.muted,
              textTransform: "uppercase",
              letterSpacing: 0.5,
              marginBottom: 8,
            }}
          >
            Booking Status
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            {STATUS_STEPS.map((step, i) => (
              <React.Fragment key={step.label}>
                <View style={{ flex: 1, alignItems: "center", gap: 3 }}>
                  <View
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 11,
                      backgroundColor:
                        step.state === "done"
                          ? C.green
                          : step.state === "active"
                            ? C.amber
                            : C.cream2,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 9,
                        fontWeight: "700",
                        color: step.state === "todo" ? C.muted : "#fff",
                      }}
                    >
                      {step.state === "done"
                        ? "✓"
                        : step.state === "active"
                          ? "!"
                          : String(i + 1)}
                    </Text>
                  </View>
                  <Text
                    style={{ fontSize: 8, color: C.muted, textAlign: "center" }}
                  >
                    {step.label}
                  </Text>
                </View>
                {i < STATUS_STEPS.length - 1 && (
                  <View
                    style={{
                      flex: 1,
                      height: 2,
                      backgroundColor:
                        step.state === "done" ? C.green : C.border,
                      marginTop: -14,
                    }}
                  />
                )}
              </React.Fragment>
            ))}
          </View>
          <Text
            style={{
              fontSize: 9,
              color: C.amber,
              textAlign: "center",
              marginTop: 6,
              fontWeight: "600",
            }}
          >
            ⏱ You have {BOOKING.timeLeft} to confirm or auto-cancel applies
          </Text>
        </View>

        <View
          style={{ paddingHorizontal: 16, paddingBottom: 24, paddingTop: 12 }}
        >
          {/* Booking Details */}
          <Text style={secDiv}>Booking Details</Text>
          <View
            style={{
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: C.border,
              borderRadius: 12,
              padding: 12,
              marginBottom: 12,
            }}
          >
            {[
              ["Listing", BOOKING.listing],
              ["Dates", BOOKING.dates],
              ["Duration", BOOKING.duration],
              ["Guests", BOOKING.guests],
              ["Gross Amount", BOOKING.gross, C.amber],
              ["Platform Fee (3%)", BOOKING.platformFee, C.red],
              ["TDS (1%)", BOOKING.tds, C.red],
            ].map(([k, v, vc]) => (
              <View
                key={k}
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  paddingVertical: 7,
                  borderBottomWidth: 1,
                  borderBottomColor: C.border,
                }}
              >
                <Text style={{ fontSize: 11, color: C.muted }}>{k}</Text>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "500",
                    color: (vc as string) || C.text,
                  }}
                >
                  {v}
                </Text>
              </View>
            ))}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                paddingVertical: 8,
                marginTop: 2,
                borderTopWidth: 2,
                borderTopColor: C.border,
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: "700", color: C.text }}>
                You Receive
              </Text>
              <Text style={{ fontSize: 11, fontWeight: "700", color: C.green }}>
                {BOOKING.youReceive}
              </Text>
            </View>
          </View>

          {/* Guest Info */}
          <Text style={secDiv}>Guest Info</Text>
          <View
            style={{
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: C.border,
              borderRadius: 12,
              padding: 12,
              marginBottom: 12,
            }}
          >
            {[
              ["Name", BOOKING.guestName],
              ["Mobile", "Verified ✓"],
              ["Advance Paid", BOOKING.advance],
              ["Special Request", BOOKING.specialReq],
            ].map(([k, v]) => (
              <View
                key={k}
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  paddingVertical: 7,
                  borderBottomWidth: 1,
                  borderBottomColor: C.border,
                }}
              >
                <Text style={{ fontSize: 11, color: C.muted }}>{k}</Text>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "500",
                    color: C.text,
                    flex: 1,
                    textAlign: "right",
                  }}
                >
                  {v}
                </Text>
              </View>
            ))}
          </View>

          {/* Chat button */}
          <TouchableOpacity
            style={{
              padding: 10,
              borderRadius: 10,
              backgroundColor: C.tealBg,
              borderWidth: 1,
              borderColor: C.teal,
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <Text style={{ fontSize: 11, fontWeight: "600", color: C.teal }}>
              💬 Chat Guest
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Bottom action bar */}
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          paddingHorizontal: 16,
          paddingVertical: 12,
          backgroundColor: "#fff",
          borderTopWidth: 1,
          borderTopColor: C.border,
        }}
      >
        <TouchableOpacity
          onPress={() => setShowDecline(true)}
          style={{
            flex: 1,
            borderWidth: 1.5,
            borderColor: "#F0B8B4",
            borderRadius: 10,
            padding: 12,
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "600", color: C.red }}>
            ✕ Decline
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setShowConfirm(true)}
          style={{
            flex: 1,
            backgroundColor: C.amber,
            borderRadius: 10,
            padding: 12,
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>
            ✓ Confirm Booking
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── DECLINE MODAL ── */}
      <Modal visible={showDecline} animationType="slide" transparent>
        <TouchableOpacity
          style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }}
          onPress={() => setShowDecline(false)}
        />
        <View
          style={{
            backgroundColor: C.cream,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
          }}
        >
          <View
            style={{
              backgroundColor: C.navy,
              padding: 16,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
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
              <TouchableOpacity
                onPress={() => setShowDecline(false)}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: "rgba(255,255,255,0.12)",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ color: "#fff", fontSize: 14 }}>←</Text>
              </TouchableOpacity>
              <Text style={{ fontSize: 16, fontWeight: "700", color: "#fff" }}>
                Decline Booking
              </Text>
            </View>
            <Text
              style={{
                fontSize: 10,
                color: "rgba(255,255,255,0.48)",
                marginLeft: 38,
              }}
            >
              {BOOKING.guestName} · {BOOKING.listing}
            </Text>
          </View>
          <ScrollView style={{ maxHeight: 500 }}>
            <View style={{ padding: 16 }}>
              <View
                style={{
                  backgroundColor: C.redBg,
                  borderRadius: 10,
                  padding: 10,
                  flexDirection: "row",
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                <Text style={{ fontSize: 13 }}>⚠️</Text>
                <Text
                  style={{
                    fontSize: 10,
                    color: C.red,
                    flex: 1,
                    lineHeight: 15,
                  }}
                >
                  Declining will notify the guest immediately and trigger a full
                  refund.
                </Text>
              </View>
              <Text style={secDiv}>Reason for Declining</Text>
              {DECLINE_REASONS.map((r, i) => (
                <TouchableOpacity
                  key={r}
                  onPress={() => setDeclineReason(i)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                    backgroundColor: "#fff",
                    borderWidth: 1.5,
                    borderColor: declineReason === i ? C.amber : C.border,
                    borderRadius: 10,
                    padding: 10,
                    marginBottom: 8,
                  }}
                >
                  <View
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: 9,
                      borderWidth: 2,
                      borderColor: declineReason === i ? C.amber : C.border,
                      backgroundColor:
                        declineReason === i ? C.amber : "transparent",
                    }}
                  />
                  <Text style={{ fontSize: 12, color: C.text }}>{r}</Text>
                </TouchableOpacity>
              ))}
              <Text style={[secDiv, { marginTop: 4 }]}>
                Additional Message{" "}
                <Text
                  style={{
                    color: "#B8AFA6",
                    fontWeight: "400",
                    textTransform: "none",
                  }}
                >
                  (optional)
                </Text>
              </Text>
              <TextInput
                value={declineNote}
                onChangeText={setDeclineNote}
                multiline
                style={{
                  backgroundColor: "#fff",
                  borderWidth: 1.5,
                  borderColor: C.border,
                  borderRadius: 10,
                  padding: 10,
                  fontSize: 11,
                  color: C.text,
                  minHeight: 70,
                  textAlignVertical: "top",
                  marginBottom: 10,
                }}
                placeholder="Add a message to the guest…"
                placeholderTextColor={C.muted}
              />
              <View
                style={{
                  backgroundColor: C.amberLight,
                  borderRadius: 10,
                  padding: 10,
                  flexDirection: "row",
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                <Text style={{ fontSize: 13 }}>💡</Text>
                <Text
                  style={{
                    fontSize: 10,
                    color: "#8B6A3A",
                    flex: 1,
                    lineHeight: 15,
                  }}
                >
                  Declining frequently lowers your listing's ranking. Suggest
                  alternate dates when possible.
                </Text>
              </View>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <TouchableOpacity
                  onPress={() => setShowDecline(false)}
                  style={{
                    flex: 1,
                    borderWidth: 1.5,
                    borderColor: C.border,
                    borderRadius: 10,
                    padding: 12,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "500",
                      color: "#5A5050",
                    }}
                  >
                    Keep Pending
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleDeclineBooking}
                  style={{
                    flex: 1,
                    backgroundColor: C.red,
                    borderRadius: 10,
                    padding: 12,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}
                  >
                    Decline Booking
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* ── CONFIRM MODAL ── */}
      <Modal visible={showConfirm} animationType="slide" transparent>
        <TouchableOpacity
          style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }}
          onPress={() => setShowConfirm(false)}
        />
        <View
          style={{
            backgroundColor: C.cream,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
          }}
        >
          <View
            style={{
              backgroundColor: C.navy,
              padding: 16,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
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
              <TouchableOpacity
                onPress={() => setShowConfirm(false)}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: "rgba(255,255,255,0.12)",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ color: "#fff", fontSize: 14 }}>←</Text>
              </TouchableOpacity>
              <Text style={{ fontSize: 16, fontWeight: "700", color: "#fff" }}>
                Confirm Booking?
              </Text>
            </View>
            <Text
              style={{
                fontSize: 10,
                color: "rgba(255,255,255,0.48)",
                marginLeft: 38,
              }}
            >
              Review details before confirming
            </Text>
          </View>
          <ScrollView style={{ maxHeight: 500 }}>
            <View style={{ padding: 16 }}>
              <View
                style={{
                  backgroundColor: "#fff",
                  borderWidth: 2,
                  borderColor: C.greenBg,
                  borderRadius: 16,
                  padding: 16,
                  marginBottom: 12,
                  alignItems: "center",
                }}
              >
                <Text style={{ fontSize: 32, marginBottom: 6 }}>🎉</Text>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "700",
                    color: C.navy,
                    marginBottom: 4,
                  }}
                >
                  Confirm for {BOOKING.guestName}
                </Text>
                <Text
                  style={{ fontSize: 12, color: C.muted, marginBottom: 10 }}
                >
                  {BOOKING.listing} · Jun 14–20 · {BOOKING.guests}
                </Text>
                <Text
                  style={{ fontSize: 22, fontWeight: "700", color: C.amber }}
                >
                  {BOOKING.gross}
                </Text>
                <Text style={{ fontSize: 10, color: C.muted }}>
                  You receive {BOOKING.youReceive} after fees
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: C.greenBg,
                  borderRadius: 10,
                  padding: 10,
                  flexDirection: "row",
                  gap: 8,
                  marginBottom: 8,
                }}
              >
                <Text style={{ fontSize: 13 }}>✅</Text>
                <Text
                  style={{
                    fontSize: 10,
                    color: C.green,
                    flex: 1,
                    lineHeight: 15,
                  }}
                >
                  {BOOKING.guestName} will be notified immediately. ₹2,100
                  advance is held in escrow.
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: C.amberLight,
                  borderRadius: 10,
                  padding: 10,
                  flexDirection: "row",
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                <Text style={{ fontSize: 13 }}>📅</Text>
                <Text
                  style={{
                    fontSize: 10,
                    color: "#8B6A3A",
                    flex: 1,
                    lineHeight: 15,
                  }}
                >
                  These dates (Jun 14–20) will be auto-blocked in your
                  Availability Calendar.
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: "#fff",
                  borderWidth: 1.5,
                  borderColor: C.border,
                  borderRadius: 12,
                  padding: 12,
                  marginBottom: 12,
                }}
              >
                {[
                  ["Instant Confirm", "OFF — manual"],
                  ["Payout Release", "D+1 after Jun 20"],
                  ["Cancellation Policy", "Moderate (50% refund)"],
                ].map(([k, v]) => (
                  <View
                    key={k}
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      paddingVertical: 7,
                      borderBottomWidth: 1,
                      borderBottomColor: C.border,
                    }}
                  >
                    <Text style={{ fontSize: 11, color: C.muted }}>{k}</Text>
                    <Text
                      style={{ fontSize: 11, fontWeight: "500", color: C.text }}
                    >
                      {v}
                    </Text>
                  </View>
                ))}
              </View>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <TouchableOpacity
                  onPress={() => setShowConfirm(false)}
                  style={{
                    flex: 1,
                    borderWidth: 1.5,
                    borderColor: C.border,
                    borderRadius: 10,
                    padding: 12,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "500",
                      color: "#5A5050",
                    }}
                  >
                    Cancel
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleConfirmBooking}
                  style={{
                    flex: 1,
                    backgroundColor: C.green,
                    borderRadius: 10,
                    padding: 12,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}
                  >
                    ✓ Confirm Booking
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const secDiv = {
  fontSize: 10,
  fontWeight: "600" as const,
  letterSpacing: 0.7,
  textTransform: "uppercase" as const,
  color: C.muted,
  marginBottom: 8,
  paddingBottom: 4,
  borderBottomWidth: 1,
  borderBottomColor: C.border,
} as any;
