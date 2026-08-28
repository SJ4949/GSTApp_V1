import { Switch } from "react-native";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { CANCELLATION_POLICIES_ADV } from "../constants";
import { useAAForm } from "../form/AdventureActivityFormik";
import { StepColors, useStepColors } from "@/theme/stepColors";

// token names — resolved against the live palette at render time
const BADGE_STYLES: Record<string, { bg: keyof StepColors; color: keyof StepColors }> = {
  green: { bg: "greenBg", color: "green" },
  amber: { bg: "amberLight", color: "amber" },
};

const POLICY_PREVIEW: Record<string, string[]> = {
  flexible: ["✅ Cancel 24+ hrs before — Full refund", "⚠️ Cancel within 24 hrs — 50% refund", "❌ No-show — No refund", "🌦️ Unsafe weather cancel by operator — Full refund / Free reschedule", "⏰ Arrive > 15 min late — Slot forfeited"],
  moderate: ["✅ Cancel 48+ hrs before — Full refund", "⚠️ Cancel 24–48 hrs — 50% refund", "❌ Cancel within 24 hrs — No refund", "🌦️ Unsafe weather cancel by operator — Full refund / Free reschedule"],
  strict: ["✅ Cancel 72+ hrs before — Full refund", "⚠️ Cancel 24–72 hrs — 50% refund", "❌ Cancel within 24 hrs — No refund"],
  custom: ["📝 Custom policy — define your own terms"],
};

export default function StepCancellationPolicy() {
  const C = useStepColors();
  const { values, setFieldValue, setField } = useAAForm();

  const previewLines = POLICY_PREVIEW[values.cancellationPolicy] ?? POLICY_PREVIEW.flexible;
  const selectedPolicyCfg = CANCELLATION_POLICIES_ADV.find((p) => p.key === values.cancellationPolicy);

  return (
    <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>

      <View style={{ flexDirection: "row", gap: 8, backgroundColor: C.blueBg, borderRadius: 10, padding: 12, marginBottom: 14 }}>
        <Text style={{ fontSize: 14 }}>📋</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>Adventure activities are weather-dependent. A transparent policy covering both participant and weather cancellations builds trust and reduces disputes.</Text>
      </View>

      {/* Participant cancellation policy */}
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
        Participant cancellation policy <Text style={{ color: C.amber }}>*</Text>
      </Text>
      {CANCELLATION_POLICIES_ADV.map((pol) => {
        const sel = values.cancellationPolicy === pol.key;
        const badgeKeys = pol.badge && pol.badgeColor ? BADGE_STYLES[pol.badgeColor] : null;
        const badge = badgeKeys ? { bg: C[badgeKeys.bg], color: C[badgeKeys.color] } : null;
        return (
          <TouchableOpacity key={pol.key} onPress={() => setFieldValue("cancellationPolicy", pol.key)} style={{ flexDirection: "row", alignItems: "flex-start", gap: 12, backgroundColor: sel ? C.violetLight : C.surface, borderRadius: 14, borderWidth: 1.5, borderColor: sel ? C.violetMid : C.border, padding: 12, marginBottom: 9 }}>
            <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: sel ? C.violetMid : C.border, backgroundColor: sel ? C.violetMid : "transparent", alignItems: "center", justifyContent: "center", marginTop: 2 }}>
              {sel && <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: C.onAccent }} />}
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 3 }}>
                <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>{pol.label}</Text>
                {badge && pol.badge && (
                  <View style={{ backgroundColor: badge.bg, borderRadius: 5, paddingHorizontal: 7, paddingVertical: 2 }}>
                    <Text style={{ fontSize: 9, fontWeight: "600", color: badge.color }}>{pol.badge}</Text>
                  </View>
                )}
              </View>
              <Text style={{ fontSize: 10, color: C.muted, lineHeight: 16 }}>{pol.desc}</Text>
            </View>
          </TouchableOpacity>
        );
      })}

      {/* Weather policy */}
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginTop: 14, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
        Weather & force majeure cancellation
      </Text>
      {[
        { key: "fullRefundWeather", label: "Full refund on weather / unsafe conditions", sub: "Operator cancels due to dangerous weather" },
        { key: "freeRescheduleWeather", label: "Free reschedule to next available slot", sub: "Alternative to refund on operator-cancel" },
        { key: "platformCreditOption", label: "Platform credit in lieu of refund", sub: "Issue platform credit if participant prefers" },
      ].map(({ key, label, sub }) => (
        <View key={key} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8 }}>
          <View style={{ flex: 1, marginRight: 10 }}>
            <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>{label}</Text>
            <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>{sub}</Text>
          </View>
          <Switch value={(values as any)[key]} onValueChange={(v) => setField(key, v)} trackColor={{ false: C.border, true: C.violetMid }} thumbColor="#fff" />
        </View>
      ))}

      {/* No-show & late arrival */}
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginTop: 14, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
        No-show & late arrival
      </Text>
      {[{ label: "No-show charge", value: values.noShowCharge }, { label: "Late arrival grace period", value: values.lateArrivalGrace }].map(({ label, value }) => (
        <View key={label} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8 }}>
          <Text style={{ fontSize: 11, color: C.text }}>{label}</Text>
          <Text style={{ fontSize: 11, fontWeight: "600", color: C.text }}>{value} ›</Text>
        </View>
      ))}

      {/* Policy preview */}
      <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginTop: 14, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
        Participant will see this policy
      </Text>
      <View style={{ backgroundColor: C.violetLight, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: C.violetPale }}>
        <Text style={{ fontSize: 11, fontWeight: "600", color: C.text, marginBottom: 6 }}>
          Cancellation Policy: {selectedPolicyCfg?.label ?? "Flexible"}
        </Text>
        {previewLines.map((line) => (
          <Text key={line} style={{ fontSize: 10, color: C.muted, lineHeight: 20 }}>{line}</Text>
        ))}
      </View>
    </ScrollView>
  );
}
