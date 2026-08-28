// Step 5: Vehicle Details & Photos
import React from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useRRForm } from "../form/RideRentalFormik";
import { StepColors, useStepColors } from "@/theme/stepColors";

const FEATURES = ["🔋 USB charging","🧳 Under-seat storage","📦 Carrier box","🗺️ GPS tracker","⛽ Full tank on pickup","🪖 Helmet included","🔒 Disc lock","🧰 Tool kit","🌧️ Rain gear"];
const INCLUSIONS = ["⛽ Fuel (prepaid)","🪖 Helmet","🛡️ Basic insurance","🗺️ GPS/maps","🔧 Roadside assist","📞 24hr support"];

export default function StepVehicleDetails() {
  const C = useStepColors();
  const { values, setField } = useRRForm();
  const vd = values.vehicleDetails;

  function setVD(field: string, val: any) {
    setField("vehicleDetails", { ...vd, [field]: val });
  }
  function toggleArr(arr: string[] = [], val: string, field: string) {
    const next = arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];
    setVD(field, next);
  }

  const PHOTO_SLOTS = ["🛵 COVER", "Rear", "Interior", "Odometer", "+ Add"];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
      <Text style={secDiv(C)}>Vehicle identity</Text>
      <View style={{ marginBottom: 11 }}>
        <Text style={lbl(C)}>Registration number *</Text>
        <TextInput value={vd.regNumber ?? ""} onChangeText={(v) => setVD("regNumber", v)} style={[inp(C), { fontWeight: "700", letterSpacing: 1.5 }]} placeholder="GA 01 Z 4421" placeholderTextColor={C.muted} autoCapitalize="characters" />
      </View>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
        <View style={{ flex: 1 }}><Text style={lbl(C)}>Make / brand *</Text><TextInput value={vd.make ?? ""} onChangeText={(v) => setVD("make", v)} style={inp(C)} placeholder="Honda" placeholderTextColor={C.muted} /></View>
        <View style={{ flex: 1 }}><Text style={lbl(C)}>Model *</Text><TextInput value={vd.model ?? ""} onChangeText={(v) => setVD("model", v)} style={inp(C)} placeholder="Activa 6G" placeholderTextColor={C.muted} /></View>
      </View>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
        <View style={{ flex: 1 }}><Text style={lbl(C)}>Year *</Text><TextInput value={vd.year ?? ""} onChangeText={(v) => setVD("year", v)} style={inp(C)} placeholder="2022" placeholderTextColor={C.muted} keyboardType="number-pad" /></View>
        <View style={{ flex: 1 }}><Text style={lbl(C)}>Colour *</Text><TextInput value={vd.colour ?? ""} onChangeText={(v) => setVD("colour", v)} style={inp(C)} placeholder="Pearl Grey" placeholderTextColor={C.muted} /></View>
      </View>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
        <View style={{ flex: 1 }}><Text style={lbl(C)}>Fuel type *</Text><TouchableOpacity style={[inp(C),{flexDirection:"row",justifyContent:"space-between",alignItems:"center"}]}><Text style={{fontSize:12,color:C.text}}>{vd.fuelType || "Select"}</Text><Text style={{color:C.muted}}>›</Text></TouchableOpacity></View>
        <View style={{ flex: 1 }}><Text style={lbl(C)}>Transmission</Text><TouchableOpacity style={[inp(C),{flexDirection:"row",justifyContent:"space-between",alignItems:"center"}]}><Text style={{fontSize:12,color:C.text}}>{vd.transmission || "Select"}</Text><Text style={{color:C.muted}}>›</Text></TouchableOpacity></View>
      </View>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
        <View style={{ flex: 1 }}><Text style={lbl(C)}>Seats *</Text><TextInput value={String(vd.seats ?? "")} onChangeText={(v) => setVD("seats", parseInt(v) || 0)} style={inp(C)} placeholder="2" keyboardType="number-pad" placeholderTextColor={C.muted} /></View>
        <View style={{ flex: 1 }}><Text style={lbl(C)}>Engine cc</Text><TextInput value={vd.engineCC ?? ""} onChangeText={(v) => setVD("engineCC", v)} style={inp(C)} placeholder="110 cc" placeholderTextColor={C.muted} /></View>
      </View>
      <View style={{ marginBottom: 14 }}>
        <Text style={lbl(C)}>Chassis / VIN number *</Text>
        <TextInput value={vd.vin ?? ""} onChangeText={(v) => setVD("vin", v)} style={inp(C)} placeholder="17-char VIN as on RC…" placeholderTextColor={C.muted} autoCapitalize="characters" />
      </View>

      <Text style={secDiv(C)}>Vehicle condition</Text>
      <View style={{ marginBottom: 11 }}>
        <Text style={lbl(C)}>Current odometer (km) *</Text>
        <TextInput value={vd.odometer ?? ""} onChangeText={(v) => setVD("odometer", v)} style={inp(C)} placeholder="12,450 km" keyboardType="number-pad" placeholderTextColor={C.muted} />
      </View>
      <View style={{ marginBottom: 14 }}>
        <Text style={lbl(C)}>Condition grade *</Text>
        <View style={{ flexDirection: "row", gap: 6 }}>
          {[["🟢 Excellent","excellent"],["🟡 Good","good"],["🟠 Fair","fair"]].map(([label,val]) => {
            const on = vd.conditionGrade === val;
            return (
              <TouchableOpacity key={val} onPress={() => setVD("conditionGrade", val)}
                style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: on ? C.forestMid : C.border, backgroundColor: on ? C.forestMid : C.surface }}>
                <Text style={{ fontSize: 10, color: on ? "#fff" : C.text }}>{label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <Text style={secDiv(C)}>Features & amenities</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
        {FEATURES.map((f) => {
          const on = (vd.features ?? []).includes(f);
          return (
            <TouchableOpacity key={f} onPress={() => toggleArr(vd.features, f, "features")}
              style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? C.forestMid : C.border, backgroundColor: on ? C.forestMid : C.surface }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : C.text }}>{f}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={secDiv(C)}>What's included in rental price</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
        {INCLUSIONS.map((f) => {
          const on = (vd.inclusions ?? []).includes(f);
          return (
            <TouchableOpacity key={f} onPress={() => toggleArr(vd.inclusions, f, "inclusions")}
              style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? C.forestMid : C.border, backgroundColor: on ? C.forestMid : C.surface }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : C.text }}>{f}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={secDiv(C)}>Vehicle photos * <Text style={{ color: C.muted, fontWeight: "400", textTransform: "none", fontSize: 9 }}>min 5 — front, rear, side, interior, odometer</Text></Text>
      <View style={{ backgroundColor: C.amberLight, borderLeftWidth: 3, borderLeftColor: C.amber, borderRadius: 6, padding: 9, marginBottom: 10 }}>
        <Text style={{ fontSize: 10, color: C.amber, lineHeight: 15 }}><Text style={{ fontWeight: "700" }}>Required:</Text> Front, Rear, Left side, Right side, Interior / dashboard, Odometer reading. Clean vehicle only.</Text>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginBottom: 14 }}>
        {PHOTO_SLOTS.map((slot, i) => (
          <TouchableOpacity key={i} style={{ width: "30%", aspectRatio: 4 / 3, borderRadius: 10, backgroundColor: i < 3 ? ["#E8D8C8","#C8D8E8","#D8E8C8"][i] : C.cream2, alignItems: "center", justifyContent: "center", borderWidth: i >= 3 ? 1.5 : 0, borderColor: C.border, borderStyle: i >= 3 ? "dashed" : "solid" }}>
            <Text style={{ fontSize: i < 3 ? 24 : 18, color: i >= 3 ? C.muted : C.text }}>{i < 3 ? "🛵" : i === 3 ? "📷" : "+"}</Text>
            <Text style={{ fontSize: 8, color: i < 3 ? "#fff" : C.muted, marginTop: 2 }}>{slot}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={secDiv(C)}>Listing description (optional)</Text>
      <TextInput value={vd.listingDescription ?? ""} onChangeText={(v) => setVD("listingDescription", v)} style={[inp(C), { minHeight: 70, textAlignVertical: "top" }]} multiline placeholder="Describe what makes this vehicle great — terrain, ease of use, storage, etc." placeholderTextColor={C.muted} />
    </ScrollView>
  );
}

const secDiv = (C: StepColors) => ({ fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: C.muted, marginBottom: 8, marginTop: 4, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border });
const lbl = (C: StepColors) => ({ fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: C.muted, marginBottom: 4 });
const inp = (C: StepColors) => ({ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, fontSize: 12, color: C.text, minHeight: 38 });
