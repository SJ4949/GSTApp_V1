import { Switch } from "react-native";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { AGENT_DOCS, LEGAL_AGREEMENTS } from "../constants";
import { useTravelAgentForm } from "../form/TravelAgentFormik";

const C = {
  teal: "#0D7377", tealBg: "#E0F4F4", tealAccent: "#4DD9DC",
  border: "#E8E0D5", muted: "#8B8078", text: "#1C2B3A",
  cream2: "#F4EFE8", blue: "#1565C0", blueBg: "#E8F1FB",
  amber: "#E8A04A", amberLight: "#FDF8F1", amberMid: "#FDF0DC",
  green: "#1B7A55", greenBg: "#EAF6F1", red: "#C0392B",
};

const AGENT_ID = "AGT-IN-20489-RK";

function SectionLabel({ label }: { label: string }) {
  return <Text style={{ fontSize: 10, fontWeight: "700", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginTop: 14, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>{label}</Text>;
}

function SummaryRow({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: C.cream2 }}>
      <Text style={{ fontSize: 11, color: C.muted }}>{label}</Text>
      <Text style={{ fontSize: 11, color: valueColor ?? C.text, fontWeight: valueColor ? "600" : "400", flex: 1, textAlign: "right", paddingLeft: 8 }}>{value}</Text>
    </View>
  );
}

export default function StepReviewSubmit() {
  const { values, setFieldValue, errors } = useTravelAgentForm();

  const mandatory = AGENT_DOCS.filter((d) => d.mandatory);
  const doneDocs = mandatory.filter((d) => values.uploadedDocs[d.key] === "done");
  const missingDocs = mandatory.filter((d) => values.uploadedDocs[d.key] !== "done");

  const agreementValues: Record<string, boolean> = {
    platformTermsAccepted: values.platformTermsAccepted,
    cancellationPolicyAccepted: values.cancellationPolicyAccepted,
    privacyPolicyAccepted: values.privacyPolicyAccepted,
    liabilityDisclaimerAccepted: values.liabilityDisclaimerAccepted,
  };

  return (
    <ScrollView style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>

      {/* Agent preview card */}
      <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 16, overflow: "hidden", marginBottom: 14 }}>
        <View style={{ height: 90, backgroundColor: "#C8D9EA", alignItems: "center", justifyContent: "center", position: "relative" }}>
          <Text style={{ fontSize: 36 }}>🌍</Text>
          <View style={{ position: "absolute", top: 8, right: 8, backgroundColor: C.teal, borderRadius: 5, paddingHorizontal: 8, paddingVertical: 3 }}>
            <Text style={{ color: "#fff", fontSize: 9, fontWeight: "700" }}>✓ VERIFIED READY</Text>
          </View>
        </View>

        {/* Avatar */}
        <View style={{ position: "absolute", top: 60, left: 16, width: 60, height: 60, borderRadius: 30, backgroundColor: C.teal, borderWidth: 3, borderColor: "#fff", alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontSize: 22 }}>🧑‍💼</Text>
        </View>

        {/* Info */}
        <View style={{ paddingTop: 38, paddingHorizontal: 14, paddingBottom: 14 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <Text style={{ fontSize: 15, fontWeight: "600", color: C.text }}>
              {values.agencyName || "Your Agency Name"}
            </Text>
            <View style={{ backgroundColor: C.tealBg, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 }}>
              <Text style={{ fontSize: 9, fontWeight: "700", color: C.teal }}>{AGENT_ID}</Text>
            </View>
          </View>
          <Text style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>
            {values.agentType} · {values.experience || "—"} · {values.city || "—"} · {values.accreditations.slice(0, 2).join(" · ") || "—"}
          </Text>
          {values.services.length > 0 && (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 5, marginTop: 8 }}>
              {values.services.slice(0, 3).map((s) => (
                <View key={s} style={{ backgroundColor: C.tealBg, borderRadius: 5, paddingHorizontal: 8, paddingVertical: 3 }}>
                  <Text style={{ fontSize: 9, fontWeight: "700", color: C.teal }}>{s}</Text>
                </View>
              ))}
            </View>
          )}
          <View style={{ flexDirection: "row", gap: 12, marginTop: 10 }}>
            {[{ val: "—", label: "Rating" }, { val: "0", label: "Bookings" }, { val: String(values.packages.length), label: "Packages" }, { val: values.accreditations[0] ?? "—", label: "Accredited" }].map(({ val, label }) => (
              <View key={label} style={{ alignItems: "center" }}>
                <Text style={{ fontSize: 14, fontWeight: "700", color: C.teal }}>{val}</Text>
                <Text style={{ fontSize: 9, color: C.muted }}>{label}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Summary checklist */}
      <SectionLabel label="Listing summary" />
      <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 14, padding: 14, marginBottom: 10 }}>
        <SummaryRow label="Agent ID" value={AGENT_ID} valueColor={C.teal} />
        <SummaryRow label="Display name" value={values.agencyName || "—"} />
        <SummaryRow label="Legal name" value={values.legalName || "—"} />
        <SummaryRow label="Agent type" value={values.agentType} />
        <SummaryRow label="Services" value={`${values.services.length} selected`} valueColor={values.services.length > 0 ? C.teal : undefined} />
        <SummaryRow label="Regions covered" value={values.regions.length > 0 ? `${values.regions.length} regions` : "—"} valueColor={values.regions.length > 0 ? C.teal : undefined} />
        <SummaryRow label="Languages" value={values.languages.slice(0, 3).map((l) => l.split(" ")[1]).join(", ") || "—"} />
        <SummaryRow label="Packages" value={values.packages.length > 0 ? `${values.packages.length} package(s)` : "None added"} valueColor={values.packages.length > 0 ? C.amber : undefined} />
        <SummaryRow label="Verification docs" value={`${doneDocs.length} of ${mandatory.length} uploaded`} valueColor={doneDocs.length < mandatory.length ? C.amber : C.green} />
        <SummaryRow label="Status after submit" value="Pending review" valueColor={C.green} />
      </View>

      {/* Booking requests preview */}
      <SectionLabel label="Booking requests — preview" />
      <View style={{ backgroundColor: "rgba(255,255,255,0.85)", borderWidth: 1.5, borderStyle: "dashed", borderColor: C.border, borderRadius: 12, padding: 14, alignItems: "center", marginBottom: 12 }}>
        <Text style={{ fontSize: 24, marginBottom: 6 }}>📋</Text>
        <Text style={{ fontSize: 12, fontWeight: "600", color: C.text, marginBottom: 3 }}>Bookings appear after approval</Text>
        <Text style={{ fontSize: 10, color: C.muted, textAlign: "center", lineHeight: 16 }}>Once your listing goes live, incoming booking requests from customers will appear in your booking dashboard. You cannot add bookings manually.</Text>
      </View>

      {/* Action required */}
      {missingDocs.length > 0 && (
        <View style={{ backgroundColor: C.amberLight, borderWidth: 1.5, borderColor: C.amber, borderRadius: 14, padding: 12, marginBottom: 12 }}>
          <Text style={{ fontSize: 12, fontWeight: "700", color: "#C47E2A", marginBottom: 8 }}>⚠️ Complete before submitting</Text>
          <View style={{ gap: 4 }}>
            {missingDocs.slice(0, 3).map((d) => (
              <Text key={d.key} style={{ fontSize: 11, color: C.muted, lineHeight: 18 }}>• Upload <Text style={{ color: C.text, fontWeight: "600" }}>{d.label}</Text> (mandatory)</Text>
            ))}
          </View>
        </View>
      )}

      {/* Legal agreements */}
      <SectionLabel label="Legal agreements *" />
      {LEGAL_AGREEMENTS.map((agreement) => {
        const val = agreementValues[agreement.key];
        return (
          <View key={agreement.key} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8 }}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>{agreement.label}</Text>
              <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>{agreement.desc}</Text>
            </View>
            <Switch value={val} onValueChange={(v) => { setFieldValue(agreement.key, v); }} trackColor={{ false: "#D4C9BE", true: C.teal }} thumbColor="#fff" />
          </View>
        );
      })}

      {/* Disclaimer */}
      <View style={{ backgroundColor: C.cream2, borderRadius: 8, padding: 10, marginTop: 4, marginBottom: 12 }}>
        <Text style={{ fontSize: 10, color: C.muted, lineHeight: 16 }}>This platform connects customers with travel agents. All travel bookings and payments are arranged between agent and customer. StayDirect is not responsible for itinerary fulfilment or financial transactions unless platform payment is enabled.</Text>
      </View>

      {/* Review timeline */}
      <View style={{ flexDirection: "row", gap: 8, backgroundColor: C.blueBg, borderRadius: 10, padding: 12 }}>
        <Text style={{ fontSize: 14 }}>⏱️</Text>
        <Text style={{ flex: 1, fontSize: 11, color: C.blue, lineHeight: 17 }}>Agent profiles are reviewed within <Text style={{ fontWeight: "700" }}>24–48 hours</Text>. You'll be notified by push, email & SMS. You can edit your profile and add more packages while under review.</Text>
      </View>
    </ScrollView>
  );
}
