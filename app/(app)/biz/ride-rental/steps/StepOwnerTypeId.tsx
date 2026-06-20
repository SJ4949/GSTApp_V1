// Step 1: Owner Type & Unique ID
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useRRForm } from "../form/RideRentalFormik";
import { BURNT_ACCENT, BURNT_LIGHT, BURNT_MID, BURNT_PALE, BORDER, CREAM, MUTED, NAVY, TEXT } from "../constants/colors";

const OWNER_TYPES = [
  { id: "individual",    icon: "🧑",  name: "Individual Owner",              desc: "Rent out your personal vehicle(s) when not in use" },
  { id: "company",       icon: "🏢",  name: "Rental Company / Startup",      desc: "Registered business with a managed fleet" },
  { id: "hotel",         icon: "🏨",  name: "Hotel / Resort Partner",         desc: "Vehicle rental as part of hospitality offering" },
  { id: "travel_agent",  icon: "🏘️", name: "Travel Agent / Tour Operator",  desc: "Add rentals to complement your travel packages" },
];

const FLEET_SIZES = ["1 vehicle", "2 – 5", "6 – 15", "16 – 50", "50+ vehicles"];
const VEHICLE_TYPES = ["🚗 Cars", "🏍️ Motorcycles", "🛵 Scooters", "🚙 SUVs", "🚐 Vans / MPVs", "🚲 Bicycles / E-bikes", "🛺 Auto-rickshaw"];
const EXPERIENCE = ["Just starting", "1 – 3 years", "3 – 7 years", "7+ years"];

export default function StepOwnerTypeId() {
  const { values, setField } = useRRForm();

  function toggleArr(arr: string[], val: string, field: string) {
    const next = arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];
    setField(field, next);
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: CREAM }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      {/* Owner ID banner */}
      <View style={{ backgroundColor: NAVY, borderRadius: 10, padding: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <View>
          <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.5)", marginBottom: 3 }}>Your Unique Owner ID</Text>
          <Text style={{ fontSize: 14, fontWeight: "700", color: BURNT_ACCENT, letterSpacing: 1.2, fontFamily: "monospace" }}>{values.ownerId}</Text>
        </View>
        <Text style={{ fontSize: 10, color: "#E8A04A" }}>Copy ID</Text>
      </View>

      {/* Info alert */}
      <View style={{ backgroundColor: "#E8F1FB", borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, marginBottom: 14 }}>
        <Text style={{ fontSize: 14 }}>🪪</Text>
        <Text style={{ fontSize: 10, color: "#1565C0", flex: 1, lineHeight: 16 }}>Your Owner ID <Text style={{ fontWeight: "700" }}>{values.ownerId}</Text> is permanent and unique. Renters can find and re-book you directly. Appears on all rental agreements and receipts.</Text>
      </View>

      {/* Owner type */}
      {OWNER_TYPES.map((t) => {
        const sel = values.ownerType === t.id;
        return (
          <TouchableOpacity key={t.id} onPress={() => setField("ownerType", t.id)}
            style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: sel ? BURNT_LIGHT : "#fff", borderRadius: 14, borderWidth: 1.5, borderColor: sel ? BURNT_MID : BORDER, padding: 13, marginBottom: 9 }}>
            <View style={{ width: 42, height: 42, borderRadius: 11, backgroundColor: sel ? BURNT_PALE : "#EDE8DF", alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 20 }}>{t.icon}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: "500", color: TEXT, marginBottom: 2 }}>{t.name}</Text>
              <Text style={{ fontSize: 10, color: MUTED }}>{t.desc}</Text>
            </View>
            <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: sel ? BURNT_MID : BORDER, backgroundColor: sel ? BURNT_MID : "transparent", alignItems: "center", justifyContent: "center" }}>
              {sel && <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: "#fff" }} />}
            </View>
          </TouchableOpacity>
        );
      })}

      {/* Fleet size */}
      <Text style={secDiv}>Fleet size *</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
        {FLEET_SIZES.map((s) => {
          const on = values.fleetSize === s;
          return (
            <TouchableOpacity key={s} onPress={() => setField("fleetSize", s)}
              style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? BURNT_MID : BORDER, backgroundColor: on ? BURNT_MID : "#fff" }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : TEXT }}>{s}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Vehicle types */}
      <Text style={secDiv}>Vehicle types you own *</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
        {VEHICLE_TYPES.map((v) => {
          const on = values.vehicleTypes.includes(v);
          return (
            <TouchableOpacity key={v} onPress={() => toggleArr(values.vehicleTypes, v, "vehicleTypes")}
              style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? BURNT_MID : BORDER, backgroundColor: on ? BURNT_MID : "#fff" }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : TEXT }}>{v}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Experience */}
      <Text style={secDiv}>Years in vehicle rental *</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {EXPERIENCE.map((e) => {
          const on = values.yearsExperience === e;
          return (
            <TouchableOpacity key={e} onPress={() => setField("yearsExperience", e)}
              style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? BURNT_MID : BORDER, backgroundColor: on ? BURNT_MID : "#fff" }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : TEXT }}>{e}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
}

const secDiv = { fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: MUTED, marginBottom: 8, marginTop: 4, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: BORDER };
