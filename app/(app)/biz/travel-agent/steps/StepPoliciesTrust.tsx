import { Switch } from "react-native";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { CANCELLATION_POLICIES } from "../constants";
import { useTravelAgentForm } from "../form/TravelAgentFormik";
import type { CancellationPolicyKey } from "../types";

const C = {
  teal: "#0D7377", tealBg: "#E0F4F4", tealAccent: "#4DD9DC",
  border: "#E8E0D5", muted: "#8B8078", text: "#1C2B3A",
  blue: "#1565C0", blueBg: "#E8F1FB",
  amber: "#E8A04A", amberLight: "#FDF8F1", amberMid: "#FDF0DC",
  green: "#1B7A55", greenBg: "#EAF6F1",
};

function SectionLabel({ label }: { label: string }) {
  return <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginTop: 16, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>{label}</Text>;
}

function ToggleRow({ label, sub, value, onChange }: { label: string; sub: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8 }}>
      <View style={{ flex: 1, marginRight: 10 }}>
        <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>{label}</Text>
        <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>{sub}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ false: "#D4C9BE", true: C.teal }} thumbColor="#fff" />
    </View>
  );
}

export default function StepPoliciesTrust() {
  const { values, setFieldValue } = useTravelAgentForm();

  const selectedPolicy = CANCELLATION_POLICIES.find((p) => p.key === values.cancellationPolicy);

  return (
    <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>

      {/* Cancellation policy */}
      <SectionLabel label="Cancellation policy *" />
      <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start", backgroundColor: C.blueBg, borderRadius: 10, padding: 12, marginBottom: 12 }}>
        <Text style={{ fontSize: 14 }}>📋</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>This policy is shown to customers before they confirm a booking. Clear, fair policies increase conversion.</Text>
      </View>

      {CANCELLATION_POLICIES.map((policy) => {
        const sel = values.cancellationPolicy === policy.key;
        return (
          <TouchableOpacity key={policy.key} onPress={() => setFieldValue("cancellationPolicy", policy.key as CancellationPolicyKey)} style={{ flexDirection: "row", alignItems: "flex-start", gap: 12, backgroundColor: sel ? C.tealBg : "#fff", borderRadius: 14, borderWidth: 1.5, borderColor: sel ? C.teal : C.border, padding: 14, marginBottom: 10 }}>
            <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: sel ? C.teal : C.border, alignItems: "center", justifyContent: "center", marginTop: 2, backgroundColor: sel ? C.teal : "transparent" }}>
              {sel && <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: "#fff" }} />}
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 3 }}>
                <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>{policy.label}</Text>
                {policy.badge && (
                  <View style={{ backgroundColor: policy.badgeColor === "green" ? C.greenBg : C.amberMid, borderRadius: 5, paddingHorizontal: 7, paddingVertical: 2 }}>
                    <Text style={{ fontSize: 9, fontWeight: "600", color: policy.badgeColor === "green" ? C.green : "#C47E2A" }}>{policy.badge}</Text>
                  </View>
                )}
              </View>
              <Text style={{ fontSize: 10, color: C.muted, lineHeight: 16 }}>{policy.desc}</Text>
            </View>
          </TouchableOpacity>
        );
      })}

      {/* Rescheduling */}
      <SectionLabel label="Rescheduling" />
      <ToggleRow label="Allow date changes" sub="Customer can move to another departure batch" value={values.allowDateChanges} onChange={(v) => setFieldValue("allowDateChanges", v)} />
      <View style={{ marginBottom: 12 }}>
        <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 5 }}>Min days before departure to reschedule</Text>
        <TextInput style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 12, color: C.text }} value={values.minDaysToReschedule} onChangeText={(v) => setFieldValue("minDaysToReschedule", v)} placeholder="e.g. 7 days" placeholderTextColor="#B8AFA6" />
      </View>
      <View style={{ marginBottom: 12 }}>
        <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 5 }}>Reschedule fee <Text style={{ color: "#B8AFA6", fontSize: 9, fontWeight: "400", textTransform: "none", letterSpacing: 0 }}>₹0 = free</Text></Text>
        <TextInput style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 12, color: C.text }} value={values.rescheduleFee} onChangeText={(v) => setFieldValue("rescheduleFee", v)} placeholder="₹0" placeholderTextColor="#B8AFA6" />
      </View>

      {/* Safety & trust */}
      <SectionLabel label="Safety & trust" />
      <ToggleRow label="24×7 emergency line active" sub="Visible to booked travellers only" value={values.emergency24x7Active} onChange={(v) => setFieldValue("emergency24x7Active", v)} />
      <ToggleRow label="Travel insurance offered" sub="Show insurance upsell at checkout" value={values.travelInsuranceOffered} onChange={(v) => setFieldValue("travelInsuranceOffered", v)} />
      <ToggleRow label="Verified ID badge shown" sub="Display your verification status publicly" value={values.showVerifiedBadge} onChange={(v) => setFieldValue("showVerifiedBadge", v)} />

      {/* Policy preview */}
      <SectionLabel label="Guest-facing policy preview" />
      {selectedPolicy && (
        <View style={{ backgroundColor: C.amberLight, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: C.border, marginBottom: 12 }}>
          <Text style={{ fontSize: 11, fontWeight: "600", color: C.text, marginBottom: 6 }}>Customers will see:</Text>
          <Text style={{ fontSize: 10, color: C.muted, lineHeight: 20 }}>
            ✅ Cancel 7+ days before — Full refund{"\n"}
            ⚠️ Cancel 2–6 days before — 50% refund{"\n"}
            ❌ Cancel within 48 hrs — No refund{"\n"}
            📅 Reschedule — {values.rescheduleFee === "₹0" || !values.rescheduleFee ? "Free" : values.rescheduleFee}, up to {values.minDaysToReschedule} before
          </Text>
        </View>
      )}
    </ScrollView>
  );
}
