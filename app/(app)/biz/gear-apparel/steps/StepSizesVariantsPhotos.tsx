// Step 5: Sizes, Variants & Photos
import React from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useGAForm } from "../form/GearAppFormik";
import { AMBER, BORDER, CREAM, CREAM2, MUTED, OLIVE_MID, RED, TEXT } from "../constants/colors";

const SIZES = ["UK 5","UK 6","UK 7","UK 8","UK 9","UK 10","UK 11","UK 12","S","M","L","XL","XXL","One size"];
const COLOURS = ["⬛ Black","🩶 Grey","🟤 Brown","🟢 Olive Green","🔵 Navy Blue","🔴 Red","⚪ White","🟡 Yellow"];

function Toggle({ value, onToggle }: { value: boolean; onToggle: () => void }) {
  return (
    <TouchableOpacity onPress={onToggle} style={{ width: 38, height: 22, borderRadius: 11, backgroundColor: value ? OLIVE_MID : "#BEC8AE", position: "relative" }}>
      <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: "#fff", position: "absolute", top: 2, left: value ? 18 : 2 }} />
    </TouchableOpacity>
  );
}

export default function StepSizesVariantsPhotos() {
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
    { bg: "#C8D8B8", label: "COVER" },
    { bg: "#D8C8A8", label: "Side" },
    { bg: "#C8C8D8", label: "Detail" },
    { bg: null, label: "Add" },
    { bg: null, label: "Lifestyle" },
    { bg: null, label: "Size tag" },
    { bg: null, label: "Box" },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: CREAM }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      {/* Sizes */}
      <Text style={secDiv}>Available sizes (select all that apply)</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
        {SIZES.map((s) => {
          const on = (pd.sizes ?? []).includes(s);
          return (
            <TouchableOpacity key={s} onPress={() => toggleArr(pd.sizes, s, "sizes")}
              style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? OLIVE_MID : BORDER, backgroundColor: on ? OLIVE_MID : "#fff" }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : TEXT }}>{s}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#fff", borderWidth: 1.5, borderColor: BORDER, borderRadius: 10, padding: 11, marginBottom: 14 }}>
        <View>
          <Text style={{ fontSize: 12, fontWeight: "500", color: TEXT }}>Different price per size</Text>
          <Text style={{ fontSize: 10, color: MUTED }}>E.g., larger sizes may cost more</Text>
        </View>
        <Toggle value={pd.pricingVariesBySize ?? false} onToggle={() => setPD("pricingVariesBySize", !pd.pricingVariesBySize)} />
      </View>

      {/* Colours */}
      <Text style={secDiv}>Available colours (select all that apply)</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
        {COLOURS.map((c) => {
          const on = (pd.colours ?? []).includes(c);
          return (
            <TouchableOpacity key={c} onPress={() => toggleArr(pd.colours, c, "colours")}
              style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? OLIVE_MID : BORDER, backgroundColor: on ? OLIVE_MID : "#fff" }}>
              <Text style={{ fontSize: 10, color: on ? "#fff" : TEXT }}>{c}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Variant rows */}
      <Text style={secDiv}>Variant availability & stock status</Text>
      {(pd.variants ?? []).map((v, i) => (
        <View key={v.id} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#fff", borderWidth: 1.5, borderColor: BORDER, borderRadius: 10, padding: 10, marginBottom: 7, opacity: v.inStock ? 1 : 0.55 }}>
          <View>
            <Text style={{ fontSize: 11, color: TEXT }}>{v.sizes.join(", ")} · {v.colours.join(", ")}</Text>
            <Text style={{ fontSize: 10, color: MUTED }}>{v.sizes.length} size{v.sizes.length > 1 ? "s" : ""} — {v.colours.join(" & ")}</Text>
          </View>
          <Text style={{ fontSize: 10, fontWeight: "600", color: v.inStock ? OLIVE_MID : RED }}>{v.inStock ? "In stock" : "Out of stock"}</Text>
        </View>
      ))}
      <TouchableOpacity style={{ width: "100%", borderWidth: 1.5, borderColor: BORDER, borderRadius: 12, padding: 10, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 6, marginBottom: 14, borderStyle: "dashed" }}>
        <Text style={{ fontSize: 12, fontWeight: "500", color: MUTED }}>+ Add size / colour variant</Text>
      </TouchableOpacity>

      {/* Dimensions */}
      <Text style={secDiv}>Product dimensions & weight (optional)</Text>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
        <View style={{ flex: 1 }}>
          <Text style={lbl}>Weight per unit</Text>
          <TextInput value={pd.weightPerUnit ?? ""} onChangeText={(v) => setPD("weightPerUnit", v)} style={inp} placeholder="620g" placeholderTextColor={MUTED} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={lbl}>Pack dimensions</Text>
          <TextInput value={pd.packDimensions ?? ""} onChangeText={(v) => setPD("packDimensions", v)} style={inp} placeholder="L×W×H cm" placeholderTextColor={MUTED} />
        </View>
      </View>

      {/* Photos */}
      <Text style={secDiv}>Product photos * <Text style={{ color: "#A8B098", fontWeight: "400", textTransform: "none", fontSize: 9 }}>min 3 · max 10</Text></Text>
      <View style={{ backgroundColor: "#FDF8F1", borderLeftWidth: 3, borderLeftColor: AMBER, borderRadius: 6, padding: 9, marginBottom: 10 }}>
        <Text style={{ fontSize: 10, color: "#8B6A3A", lineHeight: 15 }}><Text style={{ fontWeight: "700" }}>Required:</Text> Main front view (cover), side view, sole/grip detail. Clean white or natural background preferred.</Text>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
        {PHOTO_SLOTS.map((slot, i) => (
          <TouchableOpacity key={i} style={{ width: "22%", aspectRatio: 1, borderRadius: 10, backgroundColor: slot.bg ?? CREAM2, alignItems: "center", justifyContent: "center", borderWidth: !slot.bg ? 1.5 : 0, borderColor: BORDER, borderStyle: !slot.bg ? "dashed" : "solid" }}>
            <Text style={{ fontSize: slot.bg ? 22 : 16, color: slot.bg ? TEXT : MUTED }}>{slot.bg ? "🥾" : i === 3 ? "📷" : "+"}</Text>
            <Text style={{ fontSize: 8, color: slot.bg ? "#fff" : MUTED, marginTop: 2 }}>{slot.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Size guide */}
      <Text style={secDiv}>Size guide / fit chart (recommended)</Text>
      <TouchableOpacity style={{ borderWidth: 1.5, borderColor: BORDER, borderRadius: 12, padding: 12, backgroundColor: "#F5F7F0", alignItems: "center", marginBottom: 4, borderStyle: "dashed" }}>
        <Text style={{ fontSize: 20, marginBottom: 4 }}>📐</Text>
        <Text style={{ fontSize: 11, fontWeight: "500", color: TEXT }}>Upload size guide image</Text>
        <Text style={{ fontSize: 10, color: MUTED }}>Shown on product page to help buyers choose the right size</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const secDiv = { fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: MUTED, marginBottom: 8, marginTop: 4, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: BORDER };
const lbl = { fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: MUTED, marginBottom: 4 };
const inp = { backgroundColor: "#fff", borderWidth: 1.5, borderColor: BORDER, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, fontSize: 12, color: TEXT, minHeight: 38 };
