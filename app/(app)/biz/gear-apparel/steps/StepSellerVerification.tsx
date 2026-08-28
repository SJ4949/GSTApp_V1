import { DataIcon } from "@/components/ui/DataIcon";
// Step 8: Seller Verification Documents
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useGAForm } from "../form/GearAppFormik";
import { StepColors, useStepColors } from "@/theme/stepColors";

const DOC_META = [
  { section: "Identity verification", mandatory: true, docs: [
    { idx: 0, icon: "idcard",  name: "Government Photo ID",          sub: "Aadhaar / Passport / Driving Licence" },
    { idx: 1, icon: "🤳",  name: "Selfie with Government ID",    sub: "Live selfie holding open ID" },
    { idx: 2, icon: "balcony",  name: "Address Proof",                sub: "Utility bill / bank statement" },
  ]},
  { section: "Financial verification", mandatory: true, docs: [
    { idx: 3, icon: "card",  name: "PAN Card",                     sub: "For verification and platform compliance" },
  ]},
  { section: "Business documents", mandatory: false, docs: [
    { idx: 4, icon: "🏢",  name: "Business Registration / GST Certificate", sub: "For brands, manufacturers, and retailers" },
    { idx: 5, icon: "gst",  name: "GST Number",                   sub: "For tax compliance on sales" },
    { idx: 6, icon: "shop",  name: "Trade Licence / Shop Act Registration", sub: "Municipal trade licence for physical outlets" },
  ]},
  { section: "Brand & product authenticity", mandatory: false, docs: [
    { idx: 7, icon: "certificate",  name: "Brand Authorisation Letter",   sub: "Proves you are an authorised seller of the brand" },
    { idx: 8, icon: "eye",  name: "Product Quality / Lab Test Certificate", sub: "NABL / BIS / ISO test reports for your products" },
    { idx: 9, icon: "recycle", name: "Sustainability / Eco Certification", sub: "GOTS, Oeko-Tex, Fair Trade — shows as listing badge" },
  ]},
];

export default function StepSellerVerification() {
  const C = useStepColors();
  const { values, setField } = useGAForm();

  function toggleDoc(idx: number) {
    const docs = [...values.documents];
    if (idx >= 0 && idx < docs.length) {
      docs[idx] = { ...docs[idx], status: docs[idx].status === "uploaded" ? "pending" : "uploaded" };
      setField("documents", docs);
    }
  }

  const mandatoryCount = values.documents.slice(0, 4).length;
  const uploadedMandatory = values.documents.slice(0, 4).filter((d) => d.status === "uploaded").length;
  const pct = Math.round((uploadedMandatory / mandatoryCount) * 100);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <View style={{ backgroundColor: C.blueBg, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, marginBottom: 14 }}>
        <Text style={{ fontSize: 14 }}>🔒</Text>
        <Text style={{ fontSize: 10, color: C.blue, flex: 1, lineHeight: 16 }}>All documents encrypted and reviewed by our trust team. Verified sellers earn a 🛡️ badge shown on all listings and get higher placement in search results.</Text>
      </View>

      {DOC_META.map((section) => (
        <View key={section.section}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8, marginTop: 4 }}>
            <Text style={secDiv(C)}>{section.section}</Text>
            {section.mandatory && <Text style={{ fontSize: 9, fontWeight: "700", color: C.red }}>MANDATORY</Text>}
          </View>
          {section.docs.map((doc) => {
            const status = doc.idx < values.documents.length ? values.documents[doc.idx].status : "pending";
            const done = status === "uploaded";
            return (
              <TouchableOpacity key={doc.idx} onPress={() => toggleDoc(doc.idx)}
                style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: C.surface, borderWidth: 1.5, borderColor: done ? C.green : C.border, borderRadius: 10, padding: 11, marginBottom: 8 }}>
                <View style={{ width: 36, height: 36, borderRadius: 9, backgroundColor: done ? C.greenBg : C.cream2, alignItems: "center", justifyContent: "center" }}>
                  <DataIcon glyph={doc.icon} size={17} color={C.blue} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 11, fontWeight: "500", color: C.text }}>{doc.name}</Text>
                  <Text style={{ fontSize: 10, color: C.muted }}>{doc.sub}</Text>
                </View>
                <Text style={{ fontSize: 10, fontWeight: "600", color: done ? C.green : C.muted }}>{done ? "✓ Done" : "Upload"}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ))}

      {/* Progress */}
      <View style={{ backgroundColor: C.surface, borderRadius: 12, padding: 12, borderWidth: 1.5, borderColor: C.border, marginTop: 4 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}>
          <Text style={{ fontSize: 11, fontWeight: "500", color: C.text }}>{uploadedMandatory} of {mandatoryCount} mandatory docs uploaded</Text>
          <Text style={{ fontSize: 11, fontWeight: "600", color: C.forestMid }}>{pct}%</Text>
        </View>
        <View style={{ backgroundColor: C.border, borderRadius: 4, height: 6, overflow: "hidden" }}>
          <View style={{ height: "100%", width: `${pct}%`, backgroundColor: C.forestMid, borderRadius: 4 }} />
        </View>
        {uploadedMandatory < mandatoryCount && (
          <Text style={{ fontSize: 10, color: C.muted, marginTop: 6 }}>
            Still needed: <Text style={{ fontWeight: "700", color: C.text }}>{values.documents.slice(0, 4).filter((d) => d.status !== "uploaded").map((d) => d.name).join(", ")}</Text>
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

const secDiv = (C: StepColors) => ({ fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: C.muted, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border, flex: 1 });
