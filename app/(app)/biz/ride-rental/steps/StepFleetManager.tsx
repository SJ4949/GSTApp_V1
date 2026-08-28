import { DataIcon } from "@/components/ui/DataIcon";
// Step 4: Fleet Manager
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useRRForm } from "../form/RideRentalFormik";
import type { VehicleCategory } from "../types";
import { StepColors, useStepColors } from "@/theme/stepColors";

const VEHICLE_CATS: { id: VehicleCategory; icon: string; name: string; sub: string }[] = [
  { id: "car",        icon: "parking", name: "Car / Hatchback", sub: "4 seats+" },
  { id: "suv",        icon: "parking", name: "SUV / MUV",        sub: "6–7 seats" },
  { id: "scooter",    icon: "ride_rental", name: "Scooter",          sub: "Automatic" },
  { id: "motorcycle", icon: "ride_rental", name: "Motorcycle",       sub: "100–350cc" },
  { id: "cycle",      icon: "cycle", name: "Cycle / E-bike",   sub: "Eco rides" },
  { id: "van",        icon: "van", name: "Van / Tempo",       sub: "9+ seats" },
];

const FLEET_BG: Record<string, string> = {
  car: "#E8D5C0", bike: "#C8D5E8", scooter: "#D5E8C8", suv: "#E8C8C8",
  motorcycle: "#C8D5E8", cycle: "#D5E8C8", van: "#E8D5C0",
};

export default function StepFleetManager() {
  const C = useStepColors();
  const { values, setField } = useRRForm();

  const statusColor = (s: string) => s === "live" ? C.green : s === "draft" ? C.amber : "#1565C0";
  const statusBg    = (s: string) => s === "live" ? C.greenBg : s === "draft" ? C.amberLight : C.blueBg;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      {/* Info */}
      <View style={{ backgroundColor: C.blueBg, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, marginBottom: 14 }}>
        <Text style={{ fontSize: 14 }}>🚗</Text>
        <Text style={{ fontSize: 10, color: C.blue, flex: 1, lineHeight: 16 }}>Add each vehicle separately. Each gets its own listing, pricing, photos, and documents. You can add unlimited vehicles.</Text>
      </View>

      {/* Existing fleet */}
      {values.fleet.length > 0 && (
        <>
          <Text style={secDiv(C)}>Your fleet ({values.fleet.length} vehicle{values.fleet.length > 1 ? "s" : ""} added)</Text>
          {values.fleet.map((v, i) => {
            const catIcon = VEHICLE_CATS.find((c) => c.id === v.category)?.icon ?? "🚗";
            return (
              <View key={v.id} style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 16, overflow: "hidden", marginBottom: 12 }}>
                <View style={{ height: 80, backgroundColor: FLEET_BG[v.category] ?? "#E8D5C0", alignItems: "center", justifyContent: "center", position: "relative" }}>
                  <Text style={{ fontSize: 38 }}>{catIcon}</Text>
                  <View style={{ position: "absolute", bottom: 6, left: "50%", backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 5, paddingHorizontal: 10, paddingVertical: 2 }}>
                    <Text style={{ fontSize: 11, fontWeight: "700", letterSpacing: 1, color: C.text }}>{v.regNumber}</Text>
                  </View>
                  <View style={{ position: "absolute", top: 8, right: 8, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, backgroundColor: statusBg(v.status) }}>
                    <Text style={{ fontSize: 9, fontWeight: "600", color: statusColor(v.status) }}>{v.status === "live" ? "🟢 Live" : v.status === "draft" ? "Draft" : "Pending"}</Text>
                  </View>
                </View>
                <View style={{ padding: 12 }}>
                  <Text style={{ fontSize: 13, fontWeight: "600", color: C.text, marginBottom: 2 }}>{v.make} {v.model} · {v.colour} · {v.year}</Text>
                  <Text style={{ fontSize: 10, color: C.muted, marginBottom: 8 }}>{v.category} · {v.fuelType} · {v.transmission}</Text>
                  <View style={{ flexDirection: "row", gap: 6 }}>
                    <TouchableOpacity style={{ flex: 1, borderWidth: 1, borderColor: C.border, borderRadius: 8, padding: 7, alignItems: "center" }}>
                      <Text style={{ fontSize: 10, fontWeight: "500", color: C.muted }}>✏️ Edit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flex: 1, borderWidth: 1, borderColor: C.border, borderRadius: 8, padding: 7, alignItems: "center" }}>
                      <Text style={{ fontSize: 10, fontWeight: "500", color: C.muted }}>📋 Clone</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flex: 1, backgroundColor: C.forestMid, borderRadius: 8, padding: 7, alignItems: "center" }}>
                      <Text style={{ fontSize: 10, fontWeight: "500", color: "#fff" }}>📅 Availability</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          })}
        </>
      )}

      {/* Add new vehicle */}
      <Text style={secDiv(C)}>Add a new vehicle — choose category</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
        {VEHICLE_CATS.map((cat) => {
          const sel = values.selectedCategory === cat.id;
          return (
            <TouchableOpacity key={cat.id} onPress={() => setField("selectedCategory", cat.id)}
              style={{ width: "30%", backgroundColor: sel ? C.forestLight : C.surface, borderWidth: 1.5, borderColor: sel ? C.forestMid : C.border, borderRadius: 12, padding: 10, alignItems: "center" }}>
              <DataIcon glyph={cat.icon} size={22} color={C.blue} />
              <Text style={{ fontSize: 10, fontWeight: "500", color: C.text, textAlign: "center" }}>{cat.name}</Text>
              <Text style={{ fontSize: 9, color: C.muted }}>{cat.sub}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity style={{ backgroundColor: C.forestMid, borderRadius: 10, padding: 12, alignItems: "center", marginBottom: 10 }}>
        <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>
          + Add {VEHICLE_CATS.find((c) => c.id === values.selectedCategory)?.name ?? "Vehicle"} →
        </Text>
      </TouchableOpacity>

      <View style={{ backgroundColor: C.blueBg, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8 }}>
        <Text style={{ fontSize: 13 }}>💡</Text>
        <Text style={{ fontSize: 10, color: C.blue, flex: 1, lineHeight: 15 }}>Already added a similar vehicle? Use <Text style={{ fontWeight: "700" }}>Clone</Text> to duplicate it and only change the registration number, colour, and photos.</Text>
      </View>
    </ScrollView>
  );
}

const secDiv = (C: StepColors) => ({ fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: C.muted, marginBottom: 8, marginTop: 4, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border });
