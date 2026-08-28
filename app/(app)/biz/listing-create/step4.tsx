import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StepColors, useStepColors } from "@/theme/stepColors";

const POLICIES = [
  {
    id: "flexible",
    label: "Flexible — Full refund up to 24h before check-in",
    tip: "Recommended · Higher booking rate",
    tipKey: "green" as const,
  },
  {
    id: "moderate",
    label: "Moderate — 50% refund up to 5 days before",
    tip: "",
    tipKey: "muted" as const,
  },
  {
    id: "strict",
    label: "Strict — No refund after 24h of booking",
    tip: "",
    tipKey: "muted" as const,
  },
];

export default function ListingCreateStep4() {
  const C = useStepColors();
  const router = useRouter();
  const [basePrice, setBasePrice] = useState("2500");
  const [weekendPrice, setWeekendPrice] = useState("");
  const [peakPrice, setPeakPrice] = useState("");
  const [minStay, setMinStay] = useState("1 night");
  const [policy, setPolicy] = useState("flexible");
  const [instantConfirm, setInstantConfirm] = useState(false);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={C.navy} />
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={{
            backgroundColor: C.ink,
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: 18,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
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
            <View>
              <Text style={{ fontSize: 17, fontWeight: "700", color: "#fff" }}>
                Pricing & Policies
              </Text>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>
                🏨 Hotels & Homestays — Step 4 of 5
              </Text>
            </View>
          </View>
        </View>

        <View
          style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 4 }}
        >
          <View
            style={{
              height: 4,
              backgroundColor: C.border,
              borderRadius: 2,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                height: "100%",
                width: "80%",
                backgroundColor: C.amber,
                borderRadius: 2,
              }}
            />
          </View>
          <Text
            style={{
              fontSize: 9,
              color: C.muted,
              textAlign: "right",
              marginTop: 3,
            }}
          >
            Step 4 of 5: Pricing & Policies
          </Text>
        </View>

        <View
          style={{ paddingHorizontal: 16, paddingBottom: 24, paddingTop: 8 }}
        >
          {/* Base price */}
          <View style={{ marginBottom: 11 }}>
            <Text style={lbl(C)}>
              Base Price per Night <Text style={{ color: C.amber }}>*</Text>
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: C.surface,
                borderWidth: 1.5,
                borderColor: C.border,
                borderRadius: 10,
                paddingHorizontal: 12,
                paddingVertical: 9,
              }}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "600",
                  color: C.navy,
                  marginRight: 6,
                }}
              >
                ₹
              </Text>
              <TextInput
                value={basePrice}
                onChangeText={setBasePrice}
                style={{ flex: 1, fontSize: 13, color: C.text }}
                keyboardType="number-pad"
              />
            </View>
          </View>

          <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
            <View style={{ flex: 1 }}>
              <Text style={lbl(C)}>Weekend Price</Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: C.surface,
                  borderWidth: 1.5,
                  borderColor: C.border,
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 9,
                }}
              >
                <Text style={{ fontSize: 12, color: C.navy, marginRight: 4 }}>
                  ₹
                </Text>
                <TextInput
                  value={weekendPrice}
                  onChangeText={setWeekendPrice}
                  style={{ flex: 1, fontSize: 12, color: C.text }}
                  keyboardType="number-pad"
                  placeholder="0"
                  placeholderTextColor={C.muted}
                />
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={lbl(C)}>Peak Season</Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: C.surface,
                  borderWidth: 1.5,
                  borderColor: C.border,
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 9,
                }}
              >
                <Text style={{ fontSize: 12, color: C.navy, marginRight: 4 }}>
                  ₹
                </Text>
                <TextInput
                  value={peakPrice}
                  onChangeText={setPeakPrice}
                  style={{ flex: 1, fontSize: 12, color: C.text }}
                  keyboardType="number-pad"
                  placeholder="0"
                  placeholderTextColor={C.muted}
                />
              </View>
            </View>
          </View>

          <View style={{ marginBottom: 14 }}>
            <Text style={lbl(C)}>Minimum Stay (nights)</Text>
            <TouchableOpacity
              style={{
                backgroundColor: C.surface,
                borderWidth: 1.5,
                borderColor: C.border,
                borderRadius: 10,
                paddingHorizontal: 12,
                paddingVertical: 9,
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <Text style={{ fontSize: 12, color: C.text }}>{minStay}</Text>
              <Text style={{ fontSize: 12, color: C.faint }}>›</Text>
            </TouchableOpacity>
          </View>

          {/* Cancellation policy */}
          <Text style={secDiv(C)}>Cancellation Policy</Text>
          {POLICIES.map((p) => (
            <TouchableOpacity
              key={p.id}
              onPress={() => setPolicy(p.id)}
              style={{
                flexDirection: "row",
                alignItems: "flex-start",
                gap: 10,
                backgroundColor: C.surface,
                borderWidth: 1.5,
                borderColor: policy === p.id ? C.amber : C.border,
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
                  borderColor: policy === p.id ? C.amber : C.border,
                  backgroundColor: policy === p.id ? C.amber : "transparent",
                  marginTop: 1,
                }}
              />
              <View>
                <Text style={{ fontSize: 12, color: C.text }}>{p.label}</Text>
                {p.tip ? (
                  <Text
                    style={{ fontSize: 9, color: C[p.tipKey], marginTop: 2 }}
                  >
                    {p.tip}
                  </Text>
                ) : null}
              </View>
            </TouchableOpacity>
          ))}

          {/* Instant confirm */}
          <Text style={[secDiv(C), { marginTop: 8 }]}>Instant Confirm</Text>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: C.surface,
              borderWidth: 1.5,
              borderColor: C.border,
              borderRadius: 10,
              padding: 12,
              marginBottom: 4,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>
                Instant Booking Confirmation
              </Text>
              <Text style={{ fontSize: 10, color: C.muted }}>
                Auto-confirm when guest pays. No manual review.
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setInstantConfirm((p) => !p)}
              style={{
                width: 38,
                height: 22,
                borderRadius: 11,
                backgroundColor: instantConfirm ? C.amber : C.border,
                position: "relative",
                marginLeft: 10,
              }}
            >
              <View
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 9,
                  backgroundColor: C.surface,
                  position: "absolute",
                  top: 2,
                  left: instantConfirm ? 18 : 2,
                }}
              />
            </TouchableOpacity>
          </View>
          <Text style={{ fontSize: 10, color: C.muted, marginBottom: 16 }}>
            When OFF: you have 24h to confirm. Unconfirmed bookings auto-cancel
            with full refund.
          </Text>

          <View style={{ flexDirection: "row", gap: 8 }}>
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
            >
              <Text
                style={{ fontSize: 12, fontWeight: "500", color: C.muted }}
              >
                Back
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() =>
                router.push("/(app)/biz/listing-create/step5" as any)
              }
              style={{
                flex: 1,
                backgroundColor: C.amber,
                borderRadius: 10,
                padding: 12,
                alignItems: "center",
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>
                Continue
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const secDiv = (C: StepColors) => ({
  fontSize: 10,
  fontWeight: "600" as const,
  letterSpacing: 0.7,
  textTransform: "uppercase" as const,
  color: C.muted,
  marginBottom: 8,
  paddingBottom: 4,
  borderBottomWidth: 1,
  borderBottomColor: C.border,
});
const lbl = (C: StepColors) => ({
  fontSize: 10,
  fontWeight: "600" as const,
  letterSpacing: 0.7,
  textTransform: "uppercase" as const,
  color: C.muted,
  marginBottom: 4,
});
