// Step 11: Review & Go Live
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useRRForm } from "../form/RideRentalFormik";
import { StepColors, useStepColors } from "@/theme/stepColors";

const LEGAL_TOGGLES = [
  { field: "agreedTerms",        title: "Platform Terms & Conditions",             sub: "Rental listing guidelines & service agreement" },
  { field: "agreedSafety",       title: "Vehicle safety & maintenance commitment",  sub: "All vehicles will be roadworthy and insured at all times" },
  { field: "agreedPrivacy",      title: "Renter data privacy policy (DPDP 2023)",  sub: "Renter information handled per regulations" },
  { field: "agreedCancellation", title: "Cancellation & refund policy agreement",   sub: "I will honour the policy I have set" },
  { field: "agreedLiability",    title: "Liability disclaimer",                     sub: "Platform not liable for damage, accidents or misuse during rental" },
];

function Toggle({ value, onToggle }: { value: boolean; onToggle: () => void }) {
  const C = useStepColors();
  return (
    <TouchableOpacity onPress={onToggle} style={{ width: 38, height: 22, borderRadius: 11, backgroundColor: value ? C.forestMid : C.border, position: "relative" }}>
      <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: C.surface, position: "absolute", top: 2, left: value ? 18 : 2 }} />
    </TouchableOpacity>
  );
}

export default function StepReviewSubmit() {
  const C = useStepColors();
  const { values, setField } = useRRForm();

  const SUMMARY = [
    { key: "Owner ID",       val: values.ownerId,                       color: C.forestAccent },
    { key: "Business name",  val: values.brandName || "—" },
    { key: "Owner type",     val: values.ownerType === "individual" ? "Individual Owner" : values.ownerType === "company" ? "Rental Company" : values.ownerType },
    { key: "Operating region", val: values.districts.slice(0, 3).join(", ") || "Not set", color: C.forestAccent },
    { key: "Vehicles listed", val: `${values.fleet.length} added`, color: values.fleet.length > 0 ? C.green : C.amber },
    { key: "Pricing set",    val: values.fullDayRate ? "✓ Set"  : "⚠️ Incomplete", color: values.fullDayRate ? C.green : C.amber },
    { key: "Calendar set",   val: "✓ Configured", color: C.green },
    { key: "Status after submit", val: "Pending review", color: C.green },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      {/* Owner preview card */}
      <View style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 16, overflow: "hidden", marginBottom: 14 }}>
        <View style={{ height: 90, backgroundColor: C.amberLight, alignItems: "center", justifyContent: "center", position: "relative" }}>
          <Text style={{ fontSize: 36 }}>🚗</Text>
          <View style={{ position: "absolute", top: 8, right: 8, backgroundColor: C.forestMid, borderRadius: 5, paddingHorizontal: 8, paddingVertical: 3 }}>
            <Text style={{ fontSize: 9, fontWeight: "700", color: "#fff" }}>✓ VERIFIED READY</Text>
          </View>
        </View>
        <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: C.forestMid, borderWidth: 3, borderColor: C.surface, alignItems: "center", justifyContent: "center", position: "absolute", top: 60, left: 16 }}>
          <Text style={{ fontSize: 22 }}>🚗</Text>
        </View>
        <View style={{ paddingTop: 38, paddingHorizontal: 14, paddingBottom: 14 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 4 }}>
            <Text style={{ fontSize: 15, fontWeight: "600", color: C.text }}>{values.brandName || "Your Business Name"}</Text>
            <View style={{ backgroundColor: C.forestLight, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 }}>
              <Text style={{ fontSize: 9, fontWeight: "600", color: C.forestMid }}>{values.ownerId}</Text>
            </View>
          </View>
          <Text style={{ fontSize: 11, color: C.muted, marginBottom: 8 }}>{values.ownerType} · {values.yearsExperience} · {values.city || "Location"}</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 5, marginBottom: 10 }}>
            {values.vehicleTypes.slice(0, 4).map((vt, i) => (
              <View key={i} style={{ backgroundColor: C.forestLight, borderRadius: 5, paddingHorizontal: 8, paddingVertical: 3 }}>
                <Text style={{ fontSize: 9, fontWeight: "600", color: C.forestMid }}>{vt}</Text>
              </View>
            ))}
            {values.airportPickup && <View style={{ backgroundColor: C.forestLight, borderRadius: 5, paddingHorizontal: 8, paddingVertical: 3 }}><Text style={{ fontSize: 9, fontWeight: "600", color: C.forestMid }}>✈️ Airport pickup</Text></View>}
          </View>
          <View style={{ flexDirection: "row", gap: 16 }}>
            {[["—","Rating"],["0","Rentals"],[`${values.fleet.length}`,"Vehicles"],[values.city || "—","Region"]].map(([v, l]) => (
              <View key={l} style={{ alignItems: "center" }}>
                <Text style={{ fontSize: 14, fontWeight: "600", color: C.forestMid }}>{v}</Text>
                <Text style={{ fontSize: 9, color: C.muted }}>{l}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Onboarding summary */}
      <Text style={secDiv(C)}>Onboarding summary</Text>
      <View style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 14, padding: 14, marginBottom: 12 }}>
        {SUMMARY.map((row) => (
          <View key={row.key} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: C.cream2 }}>
            <Text style={{ fontSize: 11, color: C.muted }}>{row.key}</Text>
            <Text style={{ fontSize: 11, fontWeight: "500", color: row.color ?? C.text }}>{row.val}</Text>
          </View>
        ))}
      </View>

      {/* Action required */}
      {(!values.fullDayRate || values.ownerDocs.filter((d) => d.status !== "uploaded").length > 0) && (
        <View style={{ backgroundColor: C.glass, borderWidth: 1.5, borderColor: C.amber, borderRadius: 14, padding: 12, marginBottom: 12 }}>
          <Text style={{ fontSize: 12, fontWeight: "600", color: C.amber, marginBottom: 8 }}>⚠️ Complete before going live</Text>
          <Text style={{ fontSize: 11, color: C.muted, lineHeight: 20 }}>
            {!values.fullDayRate && "• Set daily pricing for your vehicles\n"}
            {values.ownerDocs.filter((d) => d.status !== "uploaded").length > 0
              && `• Upload ${values.ownerDocs.filter((d) => d.status !== "uploaded").length} pending owner document(s)\n`}
            {values.fleet.length === 0 && "• Add at least one vehicle to your fleet\n"}
          </Text>
        </View>
      )}

      {/* Legal agreements */}
      <Text style={secDiv(C)}>Legal agreements *</Text>
      {LEGAL_TOGGLES.map((row) => (
        <View key={row.field} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 11, marginBottom: 8 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>{row.title}</Text>
            <Text style={{ fontSize: 10, color: C.muted }}>{row.sub}</Text>
          </View>
          <Toggle value={(values as any)[row.field]} onToggle={() => setField(row.field, !(values as any)[row.field])} />
        </View>
      ))}
      <Text style={{ fontSize: 10, color: C.muted, backgroundColor: C.cream2, borderRadius: 8, padding: 10, lineHeight: 16, marginVertical: 6 }}>
        StayDirect connects renters with vehicle owners. All rental transactions and agreements are between the owner and renter. StayDirect is not liable for vehicle damage, accidents, or losses during the rental period unless platform payment cover is active.
      </Text>

      {/* Review notice */}
      <View style={{ backgroundColor: C.blueBg, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8 }}>
        <Text style={{ fontSize: 14 }}>⏱️</Text>
        <Text style={{ fontSize: 10, color: C.blue, flex: 1, lineHeight: 16 }}>Listings are reviewed within <Text style={{ fontWeight: "700" }}>24–48 hours</Text>. You'll be notified by push, email & SMS. You can add more vehicles while under review.</Text>
      </View>
    </ScrollView>
  );
}

const secDiv = (C: StepColors) => ({ fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: C.muted, marginBottom: 8, marginTop: 4, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border });
