// Step 4: Product Details
import React from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useGAForm } from "../form/GearAppFormik";
import { StepColors, useStepColors } from "@/theme/stepColors";

const FEATURES = ["💧 Waterproof","🧊 Anti-slip sole","🏔️ High-altitude rated","⚡ Quick-dry","♻️ Sustainable materials","🌡️ Insulated","⚖️ Lightweight","🛡️ Ankle support","🔒 Puncture-resistant","🌬️ Wind-resistant","🔥 Thermal","📦 Packable"];
const SUITED_FOR = ["🏔️ High-altitude treks","🌧️ Monsoon trekking","❄️ Snow treks","🌿 Forest trails","🪨 Rocky terrain","🚵 Trail running","🏕️ Camping","🌊 Watersports","🚵 Cycling"];
const GENDERS = ["👨 Men","👩 Women","🧒 Kids / Youth","⚥ Unisex"];

export default function StepProductDetails() {
  const C = useStepColors();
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
    <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
      <View style={{ marginBottom: 11 }}>
        <Text style={lbl(C)}>Product name *</Text>
        <TextInput value={pd.name ?? ""} onChangeText={(v) => setPD("name", v)} style={inp(C)} placeholder="Quechua MH500 Waterproof Trek Boots" placeholderTextColor={C.muted} />
      </View>
      <View style={{ marginBottom: 11 }}>
        <Text style={lbl(C)}>Brand name (if different from store)</Text>
        <TextInput value={pd.brandName ?? ""} onChangeText={(v) => setPD("brandName", v)} style={inp(C)} placeholder="Quechua (Decathlon)" placeholderTextColor={C.muted} />
      </View>
      <View style={{ marginBottom: 14 }}>
        <Text style={lbl(C)}>Product description * <Text style={{ color: C.muted, fontWeight: "400", fontSize: 9, textTransform: "none", letterSpacing: 0 }}>min 50 words</Text></Text>
        <TextInput value={pd.description ?? ""} onChangeText={(v) => setPD("description", v)} style={[inp(C), { minHeight: 70, textAlignVertical: "top" }]} multiline placeholder="Mid-cut waterproof trekking boots designed for mountain trails…" placeholderTextColor={C.muted} />
      </View>

      <Text style={secDiv(C)}>Category & type</Text>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 11 }}>
        <View style={{ flex: 1 }}>
          <Text style={lbl(C)}>Category *</Text>
          <TouchableOpacity style={[inp(C), { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }]}>
            <Text style={{ fontSize: 12, color: C.text }}>{pd.category || "Select category"}</Text>
            <Text style={{ color: C.muted }}>›</Text>
          </TouchableOpacity>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={lbl(C)}>Sub-type</Text>
          <TouchableOpacity style={[inp(C), { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }]}>
            <Text style={{ fontSize: 12, color: C.text }}>{pd.description ? "Mid-cut boots" : "Select"}</Text>
            <Text style={{ color: C.muted }}>›</Text>
          </TouchableOpacity>
        </View>
      </View>
      <View style={{ marginBottom: 14 }}>
        <Text style={lbl(C)}>Gender</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {GENDERS.map((g) => {
            const on = (pd.gender ?? []).includes(g);
            return (
              <TouchableOpacity key={g} onPress={() => toggleArr(pd.gender, g, "gender")}
                style={{ paddingHorizontal: 11, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? C.forestMid : C.border, backgroundColor: on ? C.forestMid : C.surface }}>
                <Text style={{ fontSize: 10, color: on ? "#fff" : C.text }}>{g}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <Text style={secDiv(C)}>Key features (shown as badges)</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
        {FEATURES.map((f) => {
          const on = (pd.features ?? []).includes(f);
          return (
            <TouchableOpacity key={f} onPress={() => toggleArr(pd.features, f, "features")}
              style={{ paddingHorizontal: 11, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? C.forestMid : C.border, backgroundColor: on ? C.forestMid : C.surface }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : C.text }}>{f}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={secDiv(C)}>Pricing</Text>
      <View style={{ backgroundColor: C.forestLight, borderWidth: 1.5, borderColor: C.forestPale, borderRadius: 12, padding: 12, marginBottom: 10 }}>
        <Text style={{ fontSize: 11, fontWeight: "600", color: "#3D5A2A", marginBottom: 8 }}>Product pricing summary</Text>
        <View style={{ flexDirection: "row", gap: 6 }}>
          {[["MRP / listed price", pd.mrp ? `₹${pd.mrp}` : "—"], ["Selling price (from)", pd.sellingPrice ? `₹${pd.sellingPrice}` : "—"]].map(([l, v]) => (
            <View key={l} style={{ flex: 1, backgroundColor: C.surface, borderRadius: 8, padding: 8 }}>
              <Text style={{ fontSize: 9, color: C.muted, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 2 }}>{l}</Text>
              <Text style={{ fontSize: 12, fontWeight: "600", color: C.forestMid }}>{v}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={{ backgroundColor: C.blueBg, borderRadius: 10, padding: 9, flexDirection: "row", gap: 8, marginBottom: 10 }}>
        <Text style={{ fontSize: 14 }}>💡</Text>
        <Text style={{ fontSize: 10, color: C.blue, flex: 1, lineHeight: 15 }}>Buyers are redirected to your store link to purchase. Price here is for display and search filtering only.</Text>
      </View>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
        <View style={{ flex: 1 }}>
          <Text style={lbl(C)}>MRP / listed price *</Text>
          <TextInput value={pd.mrp ?? ""} onChangeText={(v) => setPD("mrp", v)} style={inp(C)} placeholder="₹5,999" keyboardType="number-pad" placeholderTextColor={C.muted} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={lbl(C)}>Selling price (from) *</Text>
          <TextInput value={pd.sellingPrice ?? ""} onChangeText={(v) => setPD("sellingPrice", v)} style={inp(C)} placeholder="₹4,999" keyboardType="number-pad" placeholderTextColor={C.muted} />
        </View>
      </View>

      <Text style={secDiv(C)}>Material & certifications (optional)</Text>
      <View style={{ marginBottom: 11 }}>
        <Text style={lbl(C)}>Primary material</Text>
        <TextInput value={pd.material ?? ""} onChangeText={(v) => setPD("material", v)} style={inp(C)} placeholder="e.g. Sympatex membrane, Vibram sole…" placeholderTextColor={C.muted} />
      </View>
      <View style={{ marginBottom: 11 }}>
        <Text style={lbl(C)}>Quality / safety certifications</Text>
        <TextInput value={pd.certifications ?? ""} onChangeText={(v) => setPD("certifications", v)} style={inp(C)} placeholder="e.g. UIAA certified, ISO 20345, CE…" placeholderTextColor={C.muted} />
      </View>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
        <View style={{ flex: 1 }}>
          <Text style={lbl(C)}>Country of origin</Text>
          <TouchableOpacity style={[inp(C), { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }]}>
            <Text style={{ fontSize: 12, color: C.text }}>{pd.countryOfOrigin || "India"}</Text>
            <Text style={{ color: C.muted }}>›</Text>
          </TouchableOpacity>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={lbl(C)}>SKU / Model number</Text>
          <TextInput value={pd.sku ?? ""} onChangeText={(v) => setPD("sku", v)} style={inp(C)} placeholder="MH500-BLK-M-EU42" placeholderTextColor={C.muted} />
        </View>
      </View>

      <Text style={secDiv(C)}>Best suited for</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {SUITED_FOR.map((s) => {
          const on = (pd.suitedFor ?? []).includes(s);
          return (
            <TouchableOpacity key={s} onPress={() => toggleArr(pd.suitedFor, s, "suitedFor")}
              style={{ paddingHorizontal: 11, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? C.forestMid : C.border, backgroundColor: on ? C.forestMid : C.surface }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : C.text }}>{s}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
}

const secDiv = (C: StepColors) => ({ fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: C.muted, marginBottom: 8, marginTop: 4, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border });
const lbl = (C: StepColors) => ({ fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: C.muted, marginBottom: 4 });
const inp = (C: StepColors) => ({ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, fontSize: 12, color: C.text, minHeight: 38 });
