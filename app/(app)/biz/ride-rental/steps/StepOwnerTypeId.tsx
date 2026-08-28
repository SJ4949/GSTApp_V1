// Step 1: Owner Type & Unique ID
import { Icon, IconName } from "@/components/ui/Icon";
import { TypeCard } from "@/components/ui/TypeCard";
import { UniqueIdBanner } from "@/components/ui/UniqueIdBanner";
import React from "react";
import { Clipboard, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useRRForm } from "../form/RideRentalFormik";
import { StepColors, useStepColors } from "@/theme/stepColors";

const OWNER_TYPES = [
  { id: "individual",    icon: "person",  name: "Individual Owner",              desc: "Rent out your personal vehicle(s) when not in use" },
  { id: "company",       icon: "company",  name: "Rental Company / Startup",      desc: "Registered business with a managed fleet" },
  { id: "hotel",         icon: "hotel",  name: "Hotel / Resort Partner",         desc: "Vehicle rental as part of hospitality offering" },
  { id: "travel_agent",  icon: "travel_agent", name: "Travel Agent / Tour Operator",  desc: "Add rentals to complement your travel packages" },
];

const FLEET_SIZES = ["1 vehicle", "2 – 5", "6 – 15", "16 – 50", "50+ vehicles"];
const VEHICLE_TYPES = ["🚗 Cars", "🏍️ Motorcycles", "🛵 Scooters", "🚙 SUVs", "🚐 Vans / MPVs", "🚲 Bicycles / E-bikes", "🛺 Auto-rickshaw"];
const EXPERIENCE = ["Just starting", "1 – 3 years", "3 – 7 years", "7+ years"];

export default function StepOwnerTypeId() {
  const C = useStepColors();
  const { values, setField } = useRRForm();

  function toggleArr(arr: string[], val: string, field: string) {
    const next = arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];
    setField(field, next);
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <UniqueIdBanner label="Your unique owner ID" id={values.ownerId} />

      {/* Info alert */}
      <View style={{ backgroundColor: C.blueBg, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, marginBottom: 14 }}>
        <Text style={{ fontSize: 14 }}>🪪</Text>
        <Text style={{ fontSize: 10, color: C.blue, flex: 1, lineHeight: 16 }}>Your Owner ID <Text style={{ fontWeight: "700" }}>{values.ownerId}</Text> is permanent and unique. Renters can find and re-book you directly. Appears on all rental agreements and receipts.</Text>
      </View>

      {/* Owner type */}
      {OWNER_TYPES.map((t) => (
          <TypeCard
            key={t.id}
            icon={t.icon as IconName}
            title={t.name}
            desc={t.desc}
            selected={values.ownerType === t.id}
            onPress={() => setField("ownerType", t.id)}
          />
        ))}

      {/* Fleet size */}
      <Text style={secDiv(C)}>Fleet size *</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
        {FLEET_SIZES.map((s) => {
          const on = values.fleetSize === s;
          return (
            <TouchableOpacity key={s} onPress={() => setField("fleetSize", s)}
              style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? C.forestMid : C.border, backgroundColor: on ? C.forestMid : C.surface }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : C.text }}>{s}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Vehicle types */}
      <Text style={secDiv(C)}>Vehicle types you own *</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
        {VEHICLE_TYPES.map((v) => {
          const on = values.vehicleTypes.includes(v);
          return (
            <TouchableOpacity key={v} onPress={() => toggleArr(values.vehicleTypes, v, "vehicleTypes")}
              style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? C.forestMid : C.border, backgroundColor: on ? C.forestMid : C.surface }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : C.text }}>{v}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Experience */}
      <Text style={secDiv(C)}>Years in vehicle rental *</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {EXPERIENCE.map((e) => {
          const on = values.yearsExperience === e;
          return (
            <TouchableOpacity key={e} onPress={() => setField("yearsExperience", e)}
              style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? C.forestMid : C.border, backgroundColor: on ? C.forestMid : C.surface }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : C.text }}>{e}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
}

const secDiv = (C: StepColors) => ({ fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: C.muted, marginBottom: 8, marginTop: 4, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border });
