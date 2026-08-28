// Step 10: Cancellation & Rental Policies
import React from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useRRForm } from "../form/RideRentalFormik";
import type { CancellationPolicy } from "../types";
import { StepColors, useStepColors } from "@/theme/stepColors";

const POLICIES: { id: CancellationPolicy; name: string; badge?: string; badgeColor?: keyof StepColors; desc: string }[] = [
  { id: "flexible",  name: "Flexible",       badge: "Most bookings", badgeColor: "green",  desc: "Full refund if cancelled 24+ hrs before pickup. 50% refund within 24 hrs. No refund for no-show or early return." },
  { id: "moderate",  name: "Moderate",       badge: "Balanced",      badgeColor: "amber",  desc: "Full refund 48+ hrs before. 50% refund 24–48 hrs. No refund within 24 hrs." },
  { id: "strict",    name: "Strict",                                                     desc: "Full refund 72+ hrs before. 50% refund 24–72 hrs. No refund within 24 hrs. Security deposit non-refundable if vehicle not returned on time." },
  { id: "custom",    name: "Custom policy",                                               desc: "Define your own refund percentages, time windows, and conditions." },
];

function Toggle({ value, onToggle }: { value: boolean; onToggle: () => void }) {
  const C = useStepColors();
  return (
    <TouchableOpacity onPress={onToggle} style={{ width: 38, height: 22, borderRadius: 11, backgroundColor: value ? C.forestMid : C.border, position: "relative" }}>
      <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: C.surface, position: "absolute", top: 2, left: value ? 18 : 2 }} />
    </TouchableOpacity>
  );
}

export default function StepCancellationPolicy() {
  const C = useStepColors();
  const { values, setField } = useRRForm();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
      <View style={{ backgroundColor: C.blueBg, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, marginBottom: 14 }}>
        <Text style={{ fontSize: 14 }}>📋</Text>
        <Text style={{ fontSize: 10, color: C.blue, flex: 1, lineHeight: 16 }}>Clear cancellation policies build trust. Flexible policies attract more bookings. Strict policies protect against no-shows.</Text>
      </View>

      {/* Policy cards */}
      <Text style={secDiv(C)}>Cancellation policy *</Text>
      {POLICIES.map((p) => {
        const sel = values.cancellationPolicy === p.id;
        return (
          <TouchableOpacity key={p.id} onPress={() => setField("cancellationPolicy", p.id)}
            style={{ flexDirection: "row", alignItems: "flex-start", gap: 12, backgroundColor: sel ? C.forestLight : C.surface, borderRadius: 14, borderWidth: 1.5, borderColor: sel ? C.forestMid : C.border, padding: 13, marginBottom: 9 }}>
            <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: sel ? C.forestMid : C.border, backgroundColor: sel ? C.forestMid : "transparent", alignItems: "center", justifyContent: "center", marginTop: 2 }}>
              {sel && <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: C.onAccent }} />}
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 3 }}>
                <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>{p.name}</Text>
                {p.badge && (
                  <View style={{ backgroundColor: p.id === "flexible" ? C.greenBg : C.amberLight, borderRadius: 5, paddingHorizontal: 7, paddingVertical: 2 }}>
                    <Text style={{ fontSize: 9, fontWeight: "600", color: p.badgeColor ? C[p.badgeColor] : C.muted }}>{p.badge}</Text>
                  </View>
                )}
              </View>
              <Text style={{ fontSize: 10, color: C.muted, lineHeight: 15 }}>{p.desc}</Text>
            </View>
          </TouchableOpacity>
        );
      })}

      {/* Early return */}
      <Text style={secDiv(C)}>Early return policy</Text>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 11, marginBottom: 8 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>Partial refund for early return</Text>
          <Text style={{ fontSize: 10, color: C.muted }}>Pro-rated refund for unused days returned early</Text>
        </View>
        <Toggle value={values.earlyReturnRefund} onToggle={() => setField("earlyReturnRefund", !values.earlyReturnRefund)} />
      </View>
      {values.earlyReturnRefund && (
        <View style={{ marginBottom: 12 }}>
          <Text style={lbl(C)}>Min rental duration for early return refund</Text>
          <TouchableOpacity style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ fontSize: 12, color: C.text }}>{values.earlyReturnMinDays}</Text>
            <Text style={{ color: C.muted }}>›</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Late return */}
      <Text style={secDiv(C)}>Late return charges</Text>
      <View style={{ marginBottom: 11 }}>
        <Text style={lbl(C)}>Late return fee (per hour) *</Text>
        <TextInput value={values.lateReturnFeePerHour} onChangeText={(v) => setField("lateReturnFeePerHour", v)} style={inp(C)} placeholder="₹80 / hr" keyboardType="number-pad" placeholderTextColor={C.muted} />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 11, marginBottom: 14 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>Auto-extend rental (if vehicle available)</Text>
          <Text style={{ fontSize: 10, color: C.muted }}>System auto-books next available slot if renter runs late</Text>
        </View>
        <Toggle value={values.autoExtend} onToggle={() => setField("autoExtend", !values.autoExtend)} />
      </View>

      {/* Owner cancel */}
      <Text style={secDiv(C)}>If you (owner) cancel a confirmed booking</Text>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 11, marginBottom: 14 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>Full refund to renter</Text>
          <Text style={{ fontSize: 10, color: C.muted }}>100% refund guaranteed on owner-initiated cancel</Text>
        </View>
        <Toggle value={values.ownerCancelFullRefund} onToggle={() => setField("ownerCancelFullRefund", !values.ownerCancelFullRefund)} />
      </View>

      {/* Preview */}
      <Text style={secDiv(C)}>Renters will see</Text>
      <View style={{ backgroundColor: C.forestLight, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: C.forestPale }}>
        <Text style={{ fontSize: 11, fontWeight: "600", color: C.text, marginBottom: 6 }}>
          Cancellation Policy: {values.cancellationPolicy.charAt(0).toUpperCase() + values.cancellationPolicy.slice(1)}
        </Text>
        <Text style={{ fontSize: 10, color: C.muted, lineHeight: 18 }}>
          {values.cancellationPolicy === "flexible"
            ? "✅ Cancel 24+ hrs before — Full refund\n⚠️ Cancel within 24 hrs — 50% refund\n❌ No-show — No refund"
            : values.cancellationPolicy === "moderate"
              ? "✅ Cancel 48+ hrs before — Full refund\n⚠️ Cancel 24–48 hrs — 50% refund\n❌ Within 24 hrs — No refund"
              : values.cancellationPolicy === "strict"
                ? "✅ Cancel 72+ hrs before — Full refund\n⚠️ Cancel 24–72 hrs — 50% refund\n❌ Within 24 hrs — No refund"
                : "Custom policy terms apply as defined by owner."
          }
          {"\n"}
          {values.earlyReturnRefund ? "🔄 Early return — Pro-rated refund\n" : ""}
          ⏰ Late return — ₹{values.lateReturnFeePerHour || "80"}/hr extra
        </Text>
      </View>
    </ScrollView>
  );
}

const secDiv = (C: StepColors) => ({ fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: C.muted, marginBottom: 8, marginTop: 4, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border });
const lbl = (C: StepColors) => ({ fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: C.muted, marginBottom: 4 });
const inp = (C: StepColors) => ({ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, fontSize: 12, color: C.text });
