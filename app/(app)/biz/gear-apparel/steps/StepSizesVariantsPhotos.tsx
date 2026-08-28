// Step 5: Sizes, Variants & Photos
import React from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useGAForm } from "../form/GearAppFormik";
import { StepColors, useStepColors } from "@/theme/stepColors";

const SIZES = ["UK 5","UK 6","UK 7","UK 8","UK 9","UK 10","UK 11","UK 12","S","M","L","XL","XXL","One size"];
const COLOURS = ["⬛ Black","🩶 Grey","🟤 Brown","🟢 Olive Green","🔵 Navy Blue","🔴 Red","⚪ White","🟡 Yellow"];

function Toggle({ value, onToggle }: { value: boolean; onToggle: () => void }) {
  const C = useStepColors();
  return (
    <TouchableOpacity onPress={onToggle} style={{ width: 38, height: 22, borderRadius: 11, backgroundColor: value ? C.forestMid : "#BEC8AE", position: "relative" }}>
      <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: C.surface, position: "absolute", top: 2, left: value ? 18 : 2 }} />
    </TouchableOpacity>
  );
}

export default function StepSizesVariantsPhotos() {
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

  const PHOTO_SLOTS = [
    { bg: C.glass, label: "COVER" },
    { bg: "#D8C8A8", label: "Side" },
    { bg: "#C8C8D8", label: "Detail" },
    { bg: null, label: "Add" },
    { bg: null, label: "Lifestyle" },
    { bg: null, label: "Size tag" },
    { bg: null, label: "Box" },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      {/* Sizes */}
      <Text style={secDiv(C)}>Available sizes (select all that apply)</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
        {SIZES.map((s) => {
          const on = (pd.sizes ?? []).includes(s);
          return (
            <TouchableOpacity key={s} onPress={() => toggleArr(pd.sizes, s, "sizes")}
              style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? C.forestMid : C.border, backgroundColor: on ? C.forestMid : C.surface }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : C.text }}>{s}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 11, marginBottom: 14 }}>
        <View>
          <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>Different price per size</Text>
          <Text style={{ fontSize: 10, color: C.muted }}>E.g., larger sizes may cost more</Text>
        </View>
        <Toggle value={pd.pricingVariesBySize ?? false} onToggle={() => setPD("pricingVariesBySize", !pd.pricingVariesBySize)} />
      </View>

      {/* Colours */}
      <Text style={secDiv(C)}>Available colours (select all that apply)</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
        {COLOURS.map((c) => {
          const on = (pd.colours ?? []).includes(c);
          return (
            <TouchableOpacity key={c} onPress={() => toggleArr(pd.colours, c, "colours")}
              style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? C.forestMid : C.border, backgroundColor: on ? C.forestMid : C.surface }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : C.text }}>{c}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Variant rows */}
      <Text style={secDiv(C)}>Variant availability & stock status</Text>
      {(pd.variants ?? []).map((v, i) => (
        <View key={v.id} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 10, marginBottom: 7, opacity: v.inStock ? 1 : 0.55 }}>
          <View>
            <Text style={{ fontSize: 11, color: C.text }}>{v.sizes.join(", ")} · {v.colours.join(", ")}</Text>
            <Text style={{ fontSize: 10, color: C.muted }}>{v.sizes.length} size{v.sizes.length > 1 ? "s" : ""} — {v.colours.join(" & ")}</Text>
          </View>
          <Text style={{ fontSize: 10, fontWeight: "600", color: v.inStock ? C.forestMid : C.red }}>{v.inStock ? "In stock" : "Out of stock"}</Text>
        </View>
      ))}
      <TouchableOpacity style={{ width: "100%", borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 10, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 6, marginBottom: 14, borderStyle: "dashed" }}>
        <Text style={{ fontSize: 12, fontWeight: "500", color: C.muted }}>+ Add size / colour variant</Text>
      </TouchableOpacity>

      {/* Dimensions */}
      <Text style={secDiv(C)}>Product dimensions & weight (optional)</Text>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
        <View style={{ flex: 1 }}>
          <Text style={lbl(C)}>Weight per unit</Text>
          <TextInput value={pd.weightPerUnit ?? ""} onChangeText={(v) => setPD("weightPerUnit", v)} style={inp(C)} placeholder="620g" placeholderTextColor={C.muted} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={lbl(C)}>Pack dimensions</Text>
          <TextInput value={pd.packDimensions ?? ""} onChangeText={(v) => setPD("packDimensions", v)} style={inp(C)} placeholder="L×W×H cm" placeholderTextColor={C.muted} />
        </View>
      </View>

      {/* Photos */}
      <Text style={secDiv(C)}>Product photos * <Text style={{ color: C.muted, fontWeight: "400", textTransform: "none", fontSize: 9 }}>min 3 · max 10</Text></Text>
      <View style={{ backgroundColor: C.glass, borderLeftWidth: 3, borderLeftColor: C.amber, borderRadius: 6, padding: 9, marginBottom: 10 }}>
        <Text style={{ fontSize: 10, color: C.amber, lineHeight: 15 }}><Text style={{ fontWeight: "700" }}>Required:</Text> Main front view (cover), side view, sole/grip detail. Clean white or natural background preferred.</Text>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
        {PHOTO_SLOTS.map((slot, i) => (
          <TouchableOpacity key={i} style={{ width: "22%", aspectRatio: 1, borderRadius: 10, backgroundColor: slot.bg ?? C.cream2, alignItems: "center", justifyContent: "center", borderWidth: !slot.bg ? 1.5 : 0, borderColor: C.border, borderStyle: !slot.bg ? "dashed" : "solid" }}>
            <Text style={{ fontSize: slot.bg ? 22 : 16, color: slot.bg ? C.text : C.muted }}>{slot.bg ? "🥾" : i === 3 ? "📷" : "+"}</Text>
            <Text style={{ fontSize: 8, color: slot.bg ? "#fff" : C.muted, marginTop: 2 }}>{slot.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Size guide */}
      <Text style={secDiv(C)}>Size guide / fit chart (recommended)</Text>
      <TouchableOpacity style={{ borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 12, backgroundColor: "#F5F7F0", alignItems: "center", marginBottom: 4, borderStyle: "dashed" }}>
        <Text style={{ fontSize: 20, marginBottom: 4 }}>📐</Text>
        <Text style={{ fontSize: 11, fontWeight: "500", color: C.text }}>Upload size guide image</Text>
        <Text style={{ fontSize: 10, color: C.muted }}>Shown on product page to help buyers choose the right size</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const secDiv = (C: StepColors) => ({ fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: C.muted, marginBottom: 8, marginTop: 4, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border });
const lbl = (C: StepColors) => ({ fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: C.muted, marginBottom: 4 });
const inp = (C: StepColors) => ({ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, fontSize: 12, color: C.text, minHeight: 38 });
