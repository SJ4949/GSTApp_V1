// Step 5: Vehicle Details & Photos
import React from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useRRForm } from "../form/RideRentalFormik";
import { AMBER, BORDER, BURNT_MID, CREAM, CREAM2, MUTED, TEXT } from "../constants/colors";

const FEATURES = ["🔋 USB charging","🧳 Under-seat storage","📦 Carrier box","🗺️ GPS tracker","⛽ Full tank on pickup","🪖 Helmet included","🔒 Disc lock","🧰 Tool kit","🌧️ Rain gear"];
const INCLUSIONS = ["⛽ Fuel (prepaid)","🪖 Helmet","🛡️ Basic insurance","🗺️ GPS/maps","🔧 Roadside assist","📞 24hr support"];

export default function StepVehicleDetails() {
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
    <ScrollView style={{ flex: 1, backgroundColor: CREAM }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
      <Text style={secDiv}>Vehicle identity</Text>
      <View style={{ marginBottom: 11 }}>
        <Text style={lbl}>Registration number *</Text>
        <TextInput value={vd.regNumber ?? ""} onChangeText={(v) => setVD("regNumber", v)} style={[inp, { fontWeight: "700", letterSpacing: 1.5 }]} placeholder="GA 01 Z 4421" placeholderTextColor={MUTED} autoCapitalize="characters" />
      </View>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
        <View style={{ flex: 1 }}><Text style={lbl}>Make / brand *</Text><TextInput value={vd.make ?? ""} onChangeText={(v) => setVD("make", v)} style={inp} placeholder="Honda" placeholderTextColor={MUTED} /></View>
        <View style={{ flex: 1 }}><Text style={lbl}>Model *</Text><TextInput value={vd.model ?? ""} onChangeText={(v) => setVD("model", v)} style={inp} placeholder="Activa 6G" placeholderTextColor={MUTED} /></View>
      </View>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
        <View style={{ flex: 1 }}><Text style={lbl}>Year *</Text><TextInput value={vd.year ?? ""} onChangeText={(v) => setVD("year", v)} style={inp} placeholder="2022" placeholderTextColor={MUTED} keyboardType="number-pad" /></View>
        <View style={{ flex: 1 }}><Text style={lbl}>Colour *</Text><TextInput value={vd.colour ?? ""} onChangeText={(v) => setVD("colour", v)} style={inp} placeholder="Pearl Grey" placeholderTextColor={MUTED} /></View>
      </View>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
        <View style={{ flex: 1 }}><Text style={lbl}>Fuel type *</Text><TouchableOpacity style={[inp,{flexDirection:"row",justifyContent:"space-between",alignItems:"center"}]}><Text style={{fontSize:12,color:TEXT}}>{vd.fuelType || "Select"}</Text><Text style={{color:MUTED}}>›</Text></TouchableOpacity></View>
        <View style={{ flex: 1 }}><Text style={lbl}>Transmission</Text><TouchableOpacity style={[inp,{flexDirection:"row",justifyContent:"space-between",alignItems:"center"}]}><Text style={{fontSize:12,color:TEXT}}>{vd.transmission || "Select"}</Text><Text style={{color:MUTED}}>›</Text></TouchableOpacity></View>
      </View>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
        <View style={{ flex: 1 }}><Text style={lbl}>Seats *</Text><TextInput value={String(vd.seats ?? "")} onChangeText={(v) => setVD("seats", parseInt(v) || 0)} style={inp} placeholder="2" keyboardType="number-pad" placeholderTextColor={MUTED} /></View>
        <View style={{ flex: 1 }}><Text style={lbl}>Engine cc</Text><TextInput value={vd.engineCC ?? ""} onChangeText={(v) => setVD("engineCC", v)} style={inp} placeholder="110 cc" placeholderTextColor={MUTED} /></View>
      </View>
      <View style={{ marginBottom: 14 }}>
        <Text style={lbl}>Chassis / VIN number *</Text>
        <TextInput value={vd.vin ?? ""} onChangeText={(v) => setVD("vin", v)} style={inp} placeholder="17-char VIN as on RC…" placeholderTextColor={MUTED} autoCapitalize="characters" />
      </View>

      <Text style={secDiv}>Vehicle condition</Text>
      <View style={{ marginBottom: 11 }}>
        <Text style={lbl}>Current odometer (km) *</Text>
        <TextInput value={vd.odometer ?? ""} onChangeText={(v) => setVD("odometer", v)} style={inp} placeholder="12,450 km" keyboardType="number-pad" placeholderTextColor={MUTED} />
      </View>
      <View style={{ marginBottom: 14 }}>
        <Text style={lbl}>Condition grade *</Text>
        <View style={{ flexDirection: "row", gap: 6 }}>
          {[["🟢 Excellent","excellent"],["🟡 Good","good"],["🟠 Fair","fair"]].map(([label,val]) => {
            const on = vd.conditionGrade === val;
            return (
              <TouchableOpacity key={val} onPress={() => setVD("conditionGrade", val)}
                style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: on ? BURNT_MID : BORDER, backgroundColor: on ? BURNT_MID : "#fff" }}>
                <Text style={{ fontSize: 10, color: on ? "#fff" : TEXT }}>{label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <Text style={secDiv}>Features & amenities</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
        {FEATURES.map((f) => {
          const on = (vd.features ?? []).includes(f);
          return (
            <TouchableOpacity key={f} onPress={() => toggleArr(vd.features, f, "features")}
              style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? BURNT_MID : BORDER, backgroundColor: on ? BURNT_MID : "#fff" }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : TEXT }}>{f}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={secDiv}>What's included in rental price</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
        {INCLUSIONS.map((f) => {
          const on = (vd.inclusions ?? []).includes(f);
          return (
            <TouchableOpacity key={f} onPress={() => toggleArr(vd.inclusions, f, "inclusions")}
              style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? BURNT_MID : BORDER, backgroundColor: on ? BURNT_MID : "#fff" }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : TEXT }}>{f}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={secDiv}>Vehicle photos * <Text style={{ color: "#B0AA9E", fontWeight: "400", textTransform: "none", fontSize: 9 }}>min 5 — front, rear, side, interior, odometer</Text></Text>
      <View style={{ backgroundColor: "#FDF0DC", borderLeftWidth: 3, borderLeftColor: AMBER, borderRadius: 6, padding: 9, marginBottom: 10 }}>
        <Text style={{ fontSize: 10, color: "#8B6A3A", lineHeight: 15 }}><Text style={{ fontWeight: "700" }}>Required:</Text> Front, Rear, Left side, Right side, Interior / dashboard, Odometer reading. Clean vehicle only.</Text>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginBottom: 14 }}>
        {PHOTO_SLOTS.map((slot, i) => (
          <TouchableOpacity key={i} style={{ width: "30%", aspectRatio: 4 / 3, borderRadius: 10, backgroundColor: i < 3 ? ["#E8D8C8","#C8D8E8","#D8E8C8"][i] : CREAM2, alignItems: "center", justifyContent: "center", borderWidth: i >= 3 ? 1.5 : 0, borderColor: BORDER, borderStyle: i >= 3 ? "dashed" : "solid" }}>
            <Text style={{ fontSize: i < 3 ? 24 : 18, color: i >= 3 ? MUTED : TEXT }}>{i < 3 ? "🛵" : i === 3 ? "📷" : "+"}</Text>
            <Text style={{ fontSize: 8, color: i < 3 ? "#fff" : MUTED, marginTop: 2 }}>{slot}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={secDiv}>Listing description (optional)</Text>
      <TextInput value={vd.listingDescription ?? ""} onChangeText={(v) => setVD("listingDescription", v)} style={[inp, { minHeight: 70, textAlignVertical: "top" }]} multiline placeholder="Describe what makes this vehicle great — terrain, ease of use, storage, etc." placeholderTextColor={MUTED} />
    </ScrollView>
  );
}

const secDiv = { fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: MUTED, marginBottom: 8, marginTop: 4, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: BORDER };
const lbl = { fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: MUTED, marginBottom: 4 };
const inp = { backgroundColor: "#fff", borderWidth: 1.5, borderColor: BORDER, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, fontSize: 12, color: TEXT, minHeight: 38 };
