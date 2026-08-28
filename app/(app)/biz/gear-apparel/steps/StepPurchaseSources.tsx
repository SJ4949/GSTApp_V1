// Step 6: Purchase Sources & Links
import React, { useState } from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useGAForm } from "../form/GearAppFormik";
import type { PurchaseSource } from "../types";
import { StepColors, useStepColors } from "@/theme/stepColors";

const PLATFORMS = [
  { id: "amazon",   label: "Amazon",     bg: "#FF9900", icon: "A" },
  { id: "flipkart", label: "Flipkart",   bg: "#2874F0", icon: "F" },
  { id: "myntra",   label: "Myntra",     bg: "#FF3F6C", icon: "M" },
  { id: "whatsapp", label: "WhatsApp",   bg: "#25D366", icon: "messages" },
  { id: "website",  label: "Own Website",bg: "#0E8FA4",     icon: "globe" },
  { id: "other",    label: "Other URL",  bg: "#24365E",      icon: "+" },
];

const PLATFORM_NAMES: Record<string, string> = { amazon: "Amazon India", flipkart: "Flipkart", myntra: "Myntra", whatsapp: "WhatsApp Order", website: "Own Website", other: "Other" };

function Toggle({ value, onToggle }: { value: boolean; onToggle: () => void }) {
  const C = useStepColors();
  return (
    <TouchableOpacity onPress={onToggle} style={{ width: 38, height: 22, borderRadius: 11, backgroundColor: value ? C.forestMid : "#BEC8AE", position: "relative" }}>
      <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: C.surface, position: "absolute", top: 2, left: value ? 18 : 2 }} />
    </TouchableOpacity>
  );
}

export default function StepPurchaseSources() {
  const C = useStepColors();
  const { values, setField } = useGAForm();
  const pd = values.productDetails;
  const sources: PurchaseSource[] = pd.purchaseSources ?? [];
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [displayLabel, setDisplayLabel] = useState("");
  const [price, setPrice] = useState("");
  const [isPrimary, setIsPrimary] = useState(false);

  function addSource() {
    if (!selectedPlatform || !url) return;
    const newSrc: PurchaseSource = {
      id: Date.now().toString(),
      platform: selectedPlatform as any,
      url, displayLabel: displayLabel || `Buy on ${PLATFORM_NAMES[selectedPlatform] ?? ""}`,
      price, isPrimary,
    };
    setField("productDetails", { ...pd, purchaseSources: [...sources, newSrc] });
    setUrl(""); setDisplayLabel(""); setPrice(""); setIsPrimary(false); setSelectedPlatform(null);
  }

  function removeSource(id: string) {
    setField("productDetails", { ...pd, purchaseSources: sources.filter((s) => s.id !== id) });
  }

  const PLATFORM_COLOR: Record<string, string> = { amazon: "#FF9900", flipkart: "#2874F0", myntra: "#FF3F6C", whatsapp: "#25D366", website: C.forest, other: C.navy };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
      <View style={{ backgroundColor: C.blueBg, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, marginBottom: 14 }}>
        <Text style={{ fontSize: 14 }}>🔗</Text>
        <Text style={{ fontSize: 10, color: C.blue, flex: 1, lineHeight: 16 }}>Buyers on StayDirect are shown this product and <Text style={{ fontWeight: "700" }}>redirected to your chosen platform</Text> to complete the purchase. Add all places where this product is available.</Text>
      </View>

      {sources.length > 0 && (
        <>
          <Text style={secDiv(C)}>Purchase sources ({sources.length} added)</Text>
          {sources.map((src) => (
            <View key={src.id} style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: src.isPrimary ? C.forestLight : C.surface, borderWidth: 1.5, borderColor: src.isPrimary ? C.forestMid : C.border, borderRadius: 12, padding: 12, marginBottom: 8 }}>
              <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: PLATFORM_COLOR[src.platform] ?? C.navy, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>{PLATFORMS.find((p) => p.id === src.platform)?.icon ?? "🌐"}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 3 }}>
                  <Text style={{ fontSize: 11, fontWeight: "600", color: C.text }}>{src.displayLabel}</Text>
                  {src.isPrimary && <View style={{ backgroundColor: C.forestMid, borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2 }}><Text style={{ fontSize: 9, fontWeight: "600", color: "#fff" }}>Primary</Text></View>}
                </View>
                <Text style={{ fontSize: 10, color: C.muted }} numberOfLines={1}>{src.url}</Text>
              </View>
              <TouchableOpacity onPress={() => removeSource(src.id)}>
                <Text style={{ fontSize: 18, color: C.muted }}>×</Text>
              </TouchableOpacity>
            </View>
          ))}
        </>
      )}

      <Text style={secDiv(C)}>Add another purchase source</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
        {PLATFORMS.map((p) => {
          const sel = selectedPlatform === p.id;
          return (
            <TouchableOpacity key={p.id} onPress={() => setSelectedPlatform(p.id)}
              style={{ width: "30%", backgroundColor: sel ? C.forestLight : C.surface, borderWidth: 1.5, borderColor: sel ? C.forestMid : C.border, borderRadius: 12, padding: 10, alignItems: "center" }}>
              <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: p.bg, alignItems: "center", justifyContent: "center", marginBottom: 6 }}>
                <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>{p.icon}</Text>
              </View>
              <Text style={{ fontSize: 9, fontWeight: "500", color: C.text }}>{p.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={{ marginBottom: 10 }}>
        <Text style={lbl(C)}>Purchase / product URL *</Text>
        <TextInput value={url} onChangeText={setUrl} style={inp(C)} placeholder="Paste direct product link…" placeholderTextColor={C.muted} />
      </View>
      <View style={{ marginBottom: 10 }}>
        <Text style={lbl(C)}>Display label (optional)</Text>
        <TextInput value={displayLabel} onChangeText={setDisplayLabel} style={inp(C)} placeholder='e.g. "Buy on Amazon", "Shop at Flipkart"…' placeholderTextColor={C.muted} />
      </View>
      <View style={{ marginBottom: 10 }}>
        <Text style={lbl(C)}>Price on this platform (optional)</Text>
        <TextInput value={price} onChangeText={setPrice} style={inp(C)} placeholder='₹4,999 or "Check link for price"…' placeholderTextColor={C.muted} />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 11, marginBottom: 12 }}>
        <View>
          <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>Set as primary purchase link</Text>
          <Text style={{ fontSize: 10, color: C.muted }}>Shown as the main "Buy Now" button on listing</Text>
        </View>
        <Toggle value={isPrimary} onToggle={() => setIsPrimary(!isPrimary)} />
      </View>
      <TouchableOpacity onPress={addSource} style={{ backgroundColor: C.forestMid, borderRadius: 10, padding: 11, alignItems: "center", marginBottom: 14 }}>
        <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>+ Add This Source</Text>
      </TouchableOpacity>

      {/* Buyer preview */}
      {sources.length > 0 && (
        <>
          <Text style={secDiv(C)}>Buyer experience preview</Text>
          <View style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 12, marginBottom: 8 }}>
            <Text style={{ fontSize: 11, fontWeight: "600", color: C.text, marginBottom: 8 }}>🎒 {pd.name || "Your Product"} — Where to buy</Text>
            {sources.slice(0, 3).map((src) => (
              <View key={src.id} style={{ backgroundColor: PLATFORM_COLOR[src.platform] ?? C.forestMid, borderRadius: 9, paddingHorizontal: 12, paddingVertical: 9, flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <Text style={{ fontSize: 11, fontWeight: "600", color: "#fff" }}>{src.displayLabel}</Text>
                <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.8)" }}>{src.price || "Check price"} →</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const secDiv = (C: StepColors) => ({ fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: C.muted, marginBottom: 8, marginTop: 4, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border });
const lbl = (C: StepColors) => ({ fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: C.muted, marginBottom: 4 });
const inp = (C: StepColors) => ({ backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, fontSize: 12, color: C.text, minHeight: 38 });
