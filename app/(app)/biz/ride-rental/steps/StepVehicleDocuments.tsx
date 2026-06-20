// Step 6: Vehicle Documents
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { AMBER, BORDER, BURNT_MID, CREAM, CREAM2, GREEN, GREEN_BG, MUTED, RED, RED_BG, TEXT } from "../constants/colors";
import { useRRForm } from "../form/RideRentalFormik";

const VEH_DOCS = [
  { section: "Registration", mandatory: true, docs: [
    { id: "rc",     icon: "📄", name: "RC Book (Registration Certificate)", sub: "Vehicle registered in owner's name", expiry: "Valid · 2032", status: "good" },
  ]},
  { section: "Insurance", mandatory: true, docs: [
    { id: "comp",   icon: "🛡️", name: "Comprehensive Insurance",          sub: "Must cover rental / commercial use", expiry: "Exp: May 2025", status: "warn" },
    { id: "third",  icon: "👥", name: "Third-Party Insurance",            sub: "Mandatory under Motor Vehicles Act",  expiry: "Valid · Apr 2026", status: "good" },
  ]},
  { section: "Roadworthiness", mandatory: true, docs: [
    { id: "puc",    icon: "🔧", name: "Vehicle Fitness / PUC Certificate", sub: "Valid emission and roadworthiness certificate", status: "done" },
  ]},
  { section: "Permit", mandatory: true, docs: [
    { id: "permit", icon: "🎫", name: "Commercial Vehicle Permit",        sub: "Allows vehicle to be used commercially for hire", status: "done" },
    { id: "tour",   icon: "🏛️", name: "Tourism / Rental Licence",         sub: "Some states require separate rental operator licence", status: "pending" },
  ]},
  { section: "Vehicle-specific", mandatory: false, docs: [
    { id: "insp",   icon: "📸", name: "Pre-rental inspection report",     sub: "Existing damage photo log — protects against disputes", status: "pending" },
  ]},
];

function expiryStyle(status: string) {
  if (status === "good") return { bg: GREEN_BG, color: GREEN };
  if (status === "warn") return { bg: "#FDF0DC", color: "#C47E2A" };
  if (status === "exp")  return { bg: RED_BG, color: RED };
  return { bg: "#F0F0F0", color: MUTED };
}

export default function StepVehicleDocuments() {
  const { values } = useRRForm();

  const uploaded = 4;
  const total    = 5;
  const pct      = Math.round((uploaded / total) * 100);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: CREAM }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <View style={{ backgroundColor: "#E8F1FB", borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, marginBottom: 14 }}>
        <Text style={{ fontSize: 14 }}>📋</Text>
        <Text style={{ fontSize: 10, color: "#1565C0", flex: 1, lineHeight: 16 }}>Documents are tracked for expiry. Expired documents automatically suspend that vehicle's listing. You'll receive reminders 30 and 7 days before expiry.</Text>
      </View>

      {VEH_DOCS.map((section) => (
        <View key={section.section}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8, marginTop: 4 }}>
            <Text style={secDiv}>{section.section}</Text>
            {section.mandatory && <Text style={{ fontSize: 9, fontWeight: "700", color: RED }}>MANDATORY</Text>}
          </View>
          {section.docs.map((doc) => {
            const es = expiryStyle(doc.status);
            return (
              <TouchableOpacity key={doc.id} style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#fff", borderWidth: 1.5, borderColor: BORDER, borderRadius: 10, padding: 11, marginBottom: 8 }}>
                <View style={{ width: 36, height: 36, borderRadius: 9, backgroundColor: CREAM2, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontSize: 17 }}>{doc.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 11, fontWeight: "500", color: TEXT }}>{doc.name}</Text>
                  <Text style={{ fontSize: 10, color: MUTED }}>{doc.sub}</Text>
                </View>
                {('expiry' in doc && doc.expiry)
                  ? <View style={{ backgroundColor: es.bg, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 }}><Text style={{ fontSize: 9, fontWeight: "600", color: es.color }}>{doc.expiry}</Text></View>
                  : doc.status === "done"
                    ? <Text style={{ fontSize: 10, fontWeight: "600", color: GREEN }}>✓ Done</Text>
                    : <Text style={{ fontSize: 10, color: MUTED }}>Upload</Text>
                }
              </TouchableOpacity>
            );
          })}
        </View>
      ))}

      {/* Warn */}
      <View style={{ backgroundColor: "#FDF8F1", borderLeftWidth: 3, borderLeftColor: AMBER, borderRadius: 6, padding: 9, marginBottom: 14 }}>
        <Text style={{ fontSize: 10, color: "#8B6A3A", lineHeight: 15 }}><Text style={{ fontWeight: "700" }}>Note:</Text> Standard personal insurance may NOT cover rentals. Ensure your insurer knows the vehicle is used for commercial rental. Upload commercial-use rider or dedicated rental insurance.</Text>
      </View>

      {/* Progress */}
      <View style={{ backgroundColor: "#fff", borderRadius: 12, padding: 12, borderWidth: 1.5, borderColor: BORDER }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}>
          <Text style={{ fontSize: 11, fontWeight: "500", color: TEXT }}>{uploaded} of {total} mandatory docs uploaded</Text>
          <Text style={{ fontSize: 11, fontWeight: "600", color: AMBER }}>{pct}%</Text>
        </View>
        <View style={{ backgroundColor: BORDER, borderRadius: 4, height: 6, overflow: "hidden" }}>
          <View style={{ height: "100%", width: `${pct}%`, backgroundColor: BURNT_MID, borderRadius: 4 }} />
        </View>
        <Text style={{ fontSize: 10, color: MUTED, marginTop: 6 }}>Remaining: <Text style={{ fontWeight: "700", color: TEXT }}>Comprehensive Insurance</Text> needs renewal · ⚠️ Expiring May 2025</Text>
      </View>
    </ScrollView>
  );
}

const secDiv = { fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: MUTED, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: BORDER, flex: 1 };
