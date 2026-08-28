import { DataIcon } from "@/components/ui/DataIcon";
// Step 7: Owner Identity & Business Documents
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useRRForm } from "../form/RideRentalFormik";
import type { DocStatus } from "../types";
import { StepColors, useStepColors } from "@/theme/stepColors";

function statusUI(status: DocStatus) {
  const C = useStepColors();
  if (status === "uploaded") return { label: "✓ Done",    color: C.green };
  if (status === "expiring") return { label: "⚠️ Pending", color: C.amber };
  return { label: "Upload", color: C.muted };
}

const OWNER_DOCS_META = [
  { section: "Identity verification", mandatory: true, docs: [
    { id: 0, icon: "idcard",  name: "Government Photo ID",         sub: "Aadhaar / Passport / Driving Licence" },
    { id: 1, icon: "🤳",  name: "Selfie with Government ID",   sub: "Live selfie holding open ID — fraud prevention" },
    { id: 2, icon: "balcony",  name: "Address Proof",               sub: "Utility bill / bank statement / rent agreement" },
  ]},
  { section: "Financial verification", mandatory: true, docs: [
    { id: 3, icon: "card",  name: "PAN Card",                    sub: "Tax compliance and payout verification" },
    { id: 4, icon: "bank",  name: "Cancelled Cheque / Bank Proof", sub: "For rental payout to bank account" },
  ]},
  { section: "Business documents", mandatory: false, docs: [
    { id: 5, icon: "🏢",  name: "Business Registration Certificate", sub: "Mandatory for rental companies & startups" },
    { id: 6, icon: "gst",  name: "GST Certificate",              sub: "Required if annual rental income > ₹20L" },
    { id: 7, icon: "certificate", name: "Tourism / Rental Operator Licence", sub: "State tourism authority licence for rental ops" },
    { id: -1, icon: "certificate", name: "Trade Licence / Shop Act",    sub: "Municipal trade licence for commercial premises" },
  ]},
];

export default function StepOwnerDocuments() {
  const C = useStepColors();
  const { values, setField } = useRRForm();

  function toggleDoc(idx: number) {
    const docs = [...values.ownerDocs];
    if (idx >= 0 && idx < docs.length) {
      docs[idx] = { ...docs[idx], status: docs[idx].status === "uploaded" ? "pending" : "uploaded" };
      setField("ownerDocs", docs);
    }
  }

  const uploaded = values.ownerDocs.filter((d) => d.status === "uploaded").length;
  const total    = values.ownerDocs.length;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <View style={{ backgroundColor: C.blueBg, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, marginBottom: 14 }}>
        <Text style={{ fontSize: 14 }}>🔒</Text>
        <Text style={{ fontSize: 10, color: C.blue, flex: 1, lineHeight: 16 }}>All documents encrypted and reviewed only by our trust & safety team. Verified owners earn a trust badge shown on every vehicle listing.</Text>
      </View>

      {OWNER_DOCS_META.map((section) => (
        <View key={section.section}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8, marginTop: 4 }}>
            <Text style={secDiv(C)}>{section.section}</Text>
            {section.mandatory && <Text style={{ fontSize: 9, fontWeight: "700", color: C.red }}>MANDATORY</Text>}
          </View>
          {section.docs.map((doc) => {
            const docStatus = doc.id >= 0 && doc.id < values.ownerDocs.length ? values.ownerDocs[doc.id].status : "pending";
            const ui = statusUI(docStatus as DocStatus);
            return (
              <TouchableOpacity key={doc.id} onPress={() => toggleDoc(doc.id)}
                style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: C.surface, borderWidth: 1.5, borderColor: docStatus === "uploaded" ? C.green : C.border, borderRadius: 10, padding: 11, marginBottom: 8 }}>
                <View style={{ width: 36, height: 36, borderRadius: 9, backgroundColor: docStatus === "uploaded" ? C.greenBg : C.cream2, alignItems: "center", justifyContent: "center" }}>
                  <DataIcon glyph={doc.icon} size={17} color={C.blue} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 11, fontWeight: "500", color: C.text }}>{doc.name}</Text>
                  <Text style={{ fontSize: 10, color: C.muted }}>{doc.sub}</Text>
                </View>
                <Text style={{ fontSize: 10, fontWeight: "600", color: ui.color }}>{ui.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ))}

      {/* Progress */}
      <View style={{ backgroundColor: C.surface, borderRadius: 12, padding: 12, borderWidth: 1.5, borderColor: C.border, marginTop: 4 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}>
          <Text style={{ fontSize: 11, fontWeight: "500", color: C.text }}>{uploaded} of {total} documents uploaded</Text>
          <Text style={{ fontSize: 11, fontWeight: "600", color: C.amber }}>{Math.round((uploaded / total) * 100)}%</Text>
        </View>
        <View style={{ backgroundColor: C.border, borderRadius: 4, height: 6, overflow: "hidden" }}>
          <View style={{ height: "100%", width: `${Math.round((uploaded / total) * 100)}%`, backgroundColor: C.forestMid, borderRadius: 4 }} />
        </View>
      </View>
    </ScrollView>
  );
}

const secDiv = (C: StepColors) => ({ fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: C.muted, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border, flex: 1 });
