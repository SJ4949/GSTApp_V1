import { Switch } from "react-native";
import { ScrollView, Text, View } from "react-native";
import { LEGAL_AGREEMENTS_ADV, OPERATOR_DOCS } from "../constants";
import { useAAForm } from "../form/AdventureActivityFormik";

const C = {
  violetMid: "#5B2D9E", violetLight: "#EEE8FA", violetPale: "#D4C2F0",
  border: "#DDD5EE", muted: "#6E6880", text: "#1C2B3A", cream2: "#EDE8F5",
  blue: "#1565C0", blueBg: "#E8F1FB",
  amber: "#E8A04A", amberLight: "#FDF8F1",
  green: "#1B7A55", greenBg: "#EAF6F1",
};

const OPERATOR_ID = "ADV-IN-07231-SK";

function SectionLabel({ label }: { label: string }) {
  return <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginTop: 14, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>{label}</Text>;
}

function SummaryRow({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: C.cream2 }}>
      <Text style={{ fontSize: 11, color: C.muted }}>{label}</Text>
      <Text style={{ fontSize: 11, color: valueColor ?? C.text, fontWeight: valueColor ? "600" : "400", flex: 1, textAlign: "right", paddingLeft: 8 }}>{value}</Text>
    </View>
  );
}

export default function StepReviewSubmit() {
  const { values, setFieldValue, setField } = useAAForm();

  const mandatory = OPERATOR_DOCS.filter((d) => d.mandatory);
  const doneDocs = mandatory.filter((d) => values.uploadedDocs[d.key] === "done");

  const legalValues: Record<string, boolean> = {
    platformTermsAccepted: values.platformTermsAccepted,
    safetyComplianceAccepted: values.safetyComplianceAccepted,
    waiverFrameworkAccepted: values.waiverFrameworkAccepted,
    cancellationPolicyAccepted: values.cancellationPolicyAccepted,
    privacyPolicyAccepted: values.privacyPolicyAccepted,
    liabilityDisclaimerAccepted: values.liabilityDisclaimerAccepted,
  };

  return (
    <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>

      {/* Operator preview card */}
      <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 16, overflow: "hidden", marginBottom: 14 }}>
        <View style={{ height: 90, backgroundColor: "#C8C8E8", alignItems: "center", justifyContent: "center", position: "relative" }}>
          <Text style={{ fontSize: 36 }}>🪂</Text>
          <View style={{ position: "absolute", top: 8, right: 8, backgroundColor: C.violetMid, borderRadius: 5, paddingHorizontal: 8, paddingVertical: 3 }}>
            <Text style={{ color: "#fff", fontSize: 9, fontWeight: "700" }}>✓ VERIFIED READY</Text>
          </View>
        </View>
        {/* Avatar */}
        <View style={{ position: "absolute", top: 60, left: 16, width: 60, height: 60, borderRadius: 30, backgroundColor: C.violetMid, borderWidth: 3, borderColor: "#fff", alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontSize: 22 }}>🧗</Text>
        </View>
        <View style={{ paddingTop: 38, paddingHorizontal: 14, paddingBottom: 14 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <Text style={{ fontSize: 15, fontWeight: "600", color: C.text }}>{values.brandName || "Your Brand Name"}</Text>
            <View style={{ backgroundColor: C.violetLight, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 }}>
              <Text style={{ fontSize: 9, fontWeight: "700", color: C.violetMid }}>{OPERATOR_ID}</Text>
            </View>
          </View>
          <Text style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>
            {values.operatorType} · {values.yearsOfOperation || "—"} · {values.city || "—"} · {values.certifications.slice(0, 2).join(" · ") || "—"}
          </Text>
          {values.activityCategories.length > 0 && (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 5, marginTop: 8 }}>
              {values.activityCategories.slice(0, 3).map((cat) => (
                <View key={cat} style={{ backgroundColor: C.violetLight, borderRadius: 5, paddingHorizontal: 8, paddingVertical: 3 }}>
                  <Text style={{ fontSize: 9, fontWeight: "700", color: C.violetMid }}>{cat}</Text>
                </View>
              ))}
            </View>
          )}
          <View style={{ flexDirection: "row", gap: 12, marginTop: 10 }}>
            {[{ val: "—", label: "Rating" }, { val: "0", label: "Sessions" }, { val: String(values.activities.length), label: "Activities" }, { val: values.primaryState || "—", label: "Region" }].map(({ val, label }) => (
              <View key={label} style={{ alignItems: "center" }}>
                <Text style={{ fontSize: 14, fontWeight: "700", color: C.violetMid }}>{val}</Text>
                <Text style={{ fontSize: 9, color: C.muted }}>{label}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Activity summary badges */}
      {values.activities.length > 0 && (
        <>
          <SectionLabel label={`Activities listed (${values.activities.length})`} />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            {values.activities.map((act) => (
              <View key={act.id} style={{ flex: 1, minWidth: "28%", backgroundColor: "#fff", borderWidth: 1.5, borderColor: act.status === "draft" ? C.amber : C.green, borderRadius: 12, padding: 8, alignItems: "center" }}>
                <Text style={{ fontSize: 18, marginBottom: 2 }}>{act.emoji}</Text>
                <Text style={{ fontSize: 10, fontWeight: "600", color: C.text }}>{act.name.split("—")[0].trim()}</Text>
                <Text style={{ fontSize: 9, fontWeight: "600", color: act.status === "draft" ? C.amber : C.green, marginTop: 2 }}>{act.status === "draft" ? "⚠️ Draft" : "🟢 Ready"}</Text>
              </View>
            ))}
          </View>
        </>
      )}

      {/* Summary checklist */}
      <SectionLabel label="Onboarding summary" />
      <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 14, padding: 14, marginBottom: 12 }}>
        <SummaryRow label="Operator ID" value={OPERATOR_ID} valueColor={C.violetMid} />
        <SummaryRow label="Brand name" value={values.brandName || "—"} />
        <SummaryRow label="Operator type" value={values.operatorType} />
        <SummaryRow label="Activities listed" value={values.activities.length > 0 ? `${values.activities.length} activity(s)` : "None added"} valueColor={values.activities.length === 0 ? C.amber : undefined} />
        <SummaryRow label="Operating regions" value={values.districts.length > 0 ? values.districts.slice(0, 2).join(", ") : "—"} valueColor={C.violetMid} />
        <SummaryRow label="Certifications" value={values.certifications.slice(0, 2).join(", ") || "—"} valueColor={C.violetMid} />
        <SummaryRow label="Operator docs" value={`${doneDocs.length} of ${mandatory.length} uploaded`} valueColor={doneDocs.length < mandatory.length ? C.amber : C.green} />
        <SummaryRow label="Safety details" value={values.sosContactName ? "✓ Complete" : "Incomplete"} valueColor={values.sosContactName ? C.green : C.amber} />
        <SummaryRow label="Pricing set" value={values.adultPrice ? `✓ ₹${values.adultPrice}/adult` : "Not set"} valueColor={values.adultPrice ? C.green : C.amber} />
        <SummaryRow label="Status after submit" value="Pending review" valueColor={C.green} />
      </View>

      {/* Bookings preview — read-only */}
      <SectionLabel label="Booking requests — preview" />
      <View style={{ backgroundColor: "rgba(255,255,255,0.85)", borderWidth: 1.5, borderStyle: "dashed", borderColor: C.border, borderRadius: 12, padding: 14, alignItems: "center", marginBottom: 12 }}>
        <Text style={{ fontSize: 24, marginBottom: 6 }}>🎯</Text>
        <Text style={{ fontSize: 12, fontWeight: "600", color: C.text, marginBottom: 3 }}>Bookings appear after approval</Text>
        <Text style={{ fontSize: 10, color: C.muted, textAlign: "center", lineHeight: 16 }}>Participant booking requests appear in your activity dashboard once your listing goes live. You do not add bookings manually here.</Text>
      </View>

      {/* Legal agreements — 6 toggles */}
      <SectionLabel label="Legal agreements *" />
      {LEGAL_AGREEMENTS_ADV.map((agreement) => (
        <View key={agreement.key} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8 }}>
          <View style={{ flex: 1, marginRight: 10 }}>
            <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>{agreement.label}</Text>
            <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>{agreement.desc}</Text>
          </View>
          <Switch value={legalValues[agreement.key] ?? false} onValueChange={(v) => setField(agreement.key, v)} trackColor={{ false: "#C4BDD8", true: C.violetMid }} thumbColor="#fff" />
        </View>
      ))}

      {/* Liability disclaimer */}
      <View style={{ backgroundColor: C.cream2, borderRadius: 8, padding: 10, marginTop: 4, marginBottom: 12 }}>
        <Text style={{ fontSize: 10, color: C.muted, lineHeight: 16 }}>
          StayDirect connects adventurers with activity operators. All adventure activities carry inherent risk. StayDirect is not responsible for injuries, accidents, property loss or incidents during activities. Operators are fully responsible for participant safety, valid licences, and regulatory compliance.
        </Text>
      </View>

      {/* Review timeline */}
      <View style={{ flexDirection: "row", gap: 8, backgroundColor: C.blueBg, borderRadius: 10, padding: 12 }}>
        <Text style={{ fontSize: 14 }}>⏱️</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>
          Adventure operator profiles are reviewed within <Text style={{ fontWeight: "700" }}>48–72 hours</Text> due to safety documentation checks. You'll be notified by push, email & SMS once approved.
        </Text>
      </View>
    </ScrollView>
  );
}
