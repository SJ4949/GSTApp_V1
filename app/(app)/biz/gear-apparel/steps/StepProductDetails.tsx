// Step 4: Product Details
import React from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useGAForm } from "../form/GearAppFormik";
import { AMBER, BLUE, BLUE_BG, BORDER, CREAM, CREAM2, MUTED, OLIVE_LIGHT, OLIVE_MID, OLIVE_PALE, TEXT } from "../constants/colors";

const FEATURES = ["💧 Waterproof","🧊 Anti-slip sole","🏔️ High-altitude rated","⚡ Quick-dry","♻️ Sustainable materials","🌡️ Insulated","⚖️ Lightweight","🛡️ Ankle support","🔒 Puncture-resistant","🌬️ Wind-resistant","🔥 Thermal","📦 Packable"];
const SUITED_FOR = ["🏔️ High-altitude treks","🌧️ Monsoon trekking","❄️ Snow treks","🌿 Forest trails","🪨 Rocky terrain","🚵 Trail running","🏕️ Camping","🌊 Watersports","🚵 Cycling"];
const GENDERS = ["👨 Men","👩 Women","🧒 Kids / Youth","⚥ Unisex"];

export default function StepProductDetails() {
  const { values, setField } = useGAForm();
  const pd = values.productDetails;

  function setPD(field: string, val: any) {
    setField("productDetails", { ...pd, [field]: val });
  }
  function toggleArr(arr: string[] = [], val: string, field: string) {
    const next = arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];
    setPD(field, next);
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: CREAM }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
      <View style={{ marginBottom: 11 }}>
        <Text style={lbl}>Product name *</Text>
        <TextInput value={pd.name ?? ""} onChangeText={(v) => setPD("name", v)} style={inp} placeholder="Quechua MH500 Waterproof Trek Boots" placeholderTextColor={MUTED} />
      </View>
      <View style={{ marginBottom: 11 }}>
        <Text style={lbl}>Brand name (if different from store)</Text>
        <TextInput value={pd.brandName ?? ""} onChangeText={(v) => setPD("brandName", v)} style={inp} placeholder="Quechua (Decathlon)" placeholderTextColor={MUTED} />
      </View>
      <View style={{ marginBottom: 14 }}>
        <Text style={lbl}>Product description * <Text style={{ color: "#A8B098", fontWeight: "400", fontSize: 9, textTransform: "none", letterSpacing: 0 }}>min 50 words</Text></Text>
        <TextInput value={pd.description ?? ""} onChangeText={(v) => setPD("description", v)} style={[inp, { minHeight: 70, textAlignVertical: "top" }]} multiline placeholder="Mid-cut waterproof trekking boots designed for mountain trails…" placeholderTextColor={MUTED} />
      </View>

      <Text style={secDiv}>Category & type</Text>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
        <View style={{ flex: 1 }}>
          <Text style={lbl}>Category *</Text>
          <TouchableOpacity style={[inp, { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }]}>
            <Text style={{ fontSize: 12, color: TEXT }}>{pd.category || "Select category"}</Text>
            <Text style={{ color: MUTED }}>›</Text>
          </TouchableOpacity>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={lbl}>Sub-type</Text>
          <TouchableOpacity style={[inp, { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }]}>
            <Text style={{ fontSize: 12, color: TEXT }}>{pd.description ? "Mid-cut boots" : "Select"}</Text>
            <Text style={{ color: MUTED }}>›</Text>
          </TouchableOpacity>
        </View>
      </View>
      <View style={{ marginBottom: 14 }}>
        <Text style={lbl}>Gender</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {GENDERS.map((g) => {
            const on = (pd.gender ?? []).includes(g);
            return (
              <TouchableOpacity key={g} onPress={() => toggleArr(pd.gender, g, "gender")}
                style={{ paddingHorizontal: 11, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? OLIVE_MID : BORDER, backgroundColor: on ? OLIVE_MID : "#fff" }}>
                <Text style={{ fontSize: 10, color: on ? "#fff" : TEXT }}>{g}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <Text style={secDiv}>Key features (shown as badges)</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
        {FEATURES.map((f) => {
          const on = (pd.features ?? []).includes(f);
          return (
            <TouchableOpacity key={f} onPress={() => toggleArr(pd.features, f, "features")}
              style={{ paddingHorizontal: 11, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? OLIVE_MID : BORDER, backgroundColor: on ? OLIVE_MID : "#fff" }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : TEXT }}>{f}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={secDiv}>Pricing</Text>
      <View style={{ backgroundColor: OLIVE_LIGHT, borderWidth: 1.5, borderColor: OLIVE_PALE, borderRadius: 12, padding: 12, marginBottom: 10 }}>
        <Text style={{ fontSize: 11, fontWeight: "600", color: "#3D5A2A", marginBottom: 8 }}>Product pricing summary</Text>
        <View style={{ flexDirection: "row", gap: 6 }}>
          {[["MRP / listed price", pd.mrp ? `₹${pd.mrp}` : "—"], ["Selling price (from)", pd.sellingPrice ? `₹${pd.sellingPrice}` : "—"]].map(([l, v]) => (
            <View key={l} style={{ flex: 1, backgroundColor: "#fff", borderRadius: 8, padding: 8 }}>
              <Text style={{ fontSize: 9, color: MUTED, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 2 }}>{l}</Text>
              <Text style={{ fontSize: 12, fontWeight: "600", color: OLIVE_MID }}>{v}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={{ backgroundColor: BLUE_BG, borderRadius: 10, padding: 9, flexDirection: "row", gap: 8, marginBottom: 10 }}>
        <Text style={{ fontSize: 14 }}>💡</Text>
        <Text style={{ fontSize: 10, color: "#1565C0", flex: 1, lineHeight: 15 }}>Buyers are redirected to your store link to purchase. Price here is for display and search filtering only.</Text>
      </View>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
        <View style={{ flex: 1 }}>
          <Text style={lbl}>MRP / listed price *</Text>
          <TextInput value={pd.mrp ?? ""} onChangeText={(v) => setPD("mrp", v)} style={inp} placeholder="₹5,999" keyboardType="number-pad" placeholderTextColor={MUTED} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={lbl}>Selling price (from) *</Text>
          <TextInput value={pd.sellingPrice ?? ""} onChangeText={(v) => setPD("sellingPrice", v)} style={inp} placeholder="₹4,999" keyboardType="number-pad" placeholderTextColor={MUTED} />
        </View>
      </View>

      <Text style={secDiv}>Material & certifications (optional)</Text>
      <View style={{ marginBottom: 11 }}>
        <Text style={lbl}>Primary material</Text>
        <TextInput value={pd.material ?? ""} onChangeText={(v) => setPD("material", v)} style={inp} placeholder="e.g. Sympatex membrane, Vibram sole…" placeholderTextColor={MUTED} />
      </View>
      <View style={{ marginBottom: 11 }}>
        <Text style={lbl}>Quality / safety certifications</Text>
        <TextInput value={pd.certifications ?? ""} onChangeText={(v) => setPD("certifications", v)} style={inp} placeholder="e.g. UIAA certified, ISO 20345, CE…" placeholderTextColor={MUTED} />
      </View>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
        <View style={{ flex: 1 }}>
          <Text style={lbl}>Country of origin</Text>
          <TouchableOpacity style={[inp, { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }]}>
            <Text style={{ fontSize: 12, color: TEXT }}>{pd.countryOfOrigin || "India"}</Text>
            <Text style={{ color: MUTED }}>›</Text>
          </TouchableOpacity>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={lbl}>SKU / Model number</Text>
          <TextInput value={pd.sku ?? ""} onChangeText={(v) => setPD("sku", v)} style={inp} placeholder="MH500-BLK-M-EU42" placeholderTextColor={MUTED} />
        </View>
      </View>

      <Text style={secDiv}>Best suited for</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {SUITED_FOR.map((s) => {
          const on = (pd.suitedFor ?? []).includes(s);
          return (
            <TouchableOpacity key={s} onPress={() => toggleArr(pd.suitedFor, s, "suitedFor")}
              style={{ paddingHorizontal: 11, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? OLIVE_MID : BORDER, backgroundColor: on ? OLIVE_MID : "#fff" }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : TEXT }}>{s}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
}

const secDiv = { fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: MUTED, marginBottom: 8, marginTop: 4, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: BORDER };
const lbl = { fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: MUTED, marginBottom: 4 };
const inp = { backgroundColor: "#fff", borderWidth: 1.5, borderColor: BORDER, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, fontSize: 12, color: TEXT, minHeight: 38 };
