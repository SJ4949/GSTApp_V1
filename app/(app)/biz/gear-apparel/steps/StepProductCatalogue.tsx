// Step 3: Product Catalogue Manager
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useGAForm } from "../form/GearAppFormik";
import { AMBER, BLUE, BLUE_BG, BORDER, CREAM, CREAM2, GREEN, GREEN_BG, MUTED, OLIVE_LIGHT, OLIVE_MID, TEXT } from "../constants/colors";
import type { CatalogProduct } from "../types";

const CATEGORIES = [
  { id: "footwear",    icon: "🥾", name: "Footwear" },
  { id: "jackets",     icon: "🧥", name: "Jackets / Layers" },
  { id: "bags",        icon: "🎒", name: "Bags / Packs" },
  { id: "pants",       icon: "🩳", name: "Pants / Shorts" },
  { id: "gloves",      icon: "🧤", name: "Gloves / Acc." },
  { id: "tents",       icon: "⛺", name: "Tents / Camp" },
  { id: "sleeping",    icon: "🛏️", name: "Sleeping Bags" },
  { id: "tools",       icon: "🔦", name: "Gear / Tools" },
  { id: "watersports", icon: "🌊", name: "Watersports" },
];

const IC_BG: Record<string, string> = {
  footwear: "#C8D8B8", jackets: "#C8C8E8", bags: "#C8C8A8", pants: "#D8C8A8",
  gloves: "#C8D8D8", tents: "#D8C8C8", sleeping: "#E8D8C8", tools: "#D0D8C0", watersports: "#A8C8D8",
};

function ProductCard({ p }: { p: CatalogProduct }) {
  const catId = p.category.toLowerCase().replace(/[^a-z]/g, "");
  const bg = IC_BG[catId] ?? "#C8D8B8";
  const catObj = CATEGORIES.find((c) => c.id === catId || p.category.toLowerCase().includes(c.name.toLowerCase().split(" ")[0].toLowerCase()));
  const icon = catObj?.icon ?? "🎒";
  return (
    <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: BORDER, borderRadius: 16, overflow: "hidden", marginBottom: 12 }}>
      <View style={{ height: 90, backgroundColor: bg, alignItems: "center", justifyContent: "center", position: "relative" }}>
        <Text style={{ fontSize: 40 }}>{icon}</Text>
        <View style={{ position: "absolute", top: 8, right: 8, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, backgroundColor: p.status === "live" ? GREEN_BG : "#FDF0DC" }}>
          <Text style={{ fontSize: 9, fontWeight: "600", color: p.status === "live" ? GREEN : AMBER }}>{p.status === "live" ? "🟢 Live" : "Draft"}</Text>
        </View>
      </View>
      <View style={{ padding: 10 }}>
        <Text style={{ fontSize: 13, fontWeight: "600", color: TEXT, marginBottom: 2 }}>{p.name}</Text>
        <Text style={{ fontSize: 10, color: MUTED, marginBottom: 8 }}>{p.category} · {p.sizes.join(", ") || "—"}</Text>
        <View style={{ flexDirection: "row", gap: 6, marginBottom: 8 }}>
          <View style={{ flex: 1, backgroundColor: CREAM2, borderRadius: 7, padding: 7 }}>
            <Text style={{ fontSize: 9, color: MUTED, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 1 }}>Price from</Text>
            <Text style={{ fontSize: 11, fontWeight: "600", color: OLIVE_MID }}>₹{p.sellingPrice}</Text>
          </View>
          <View style={{ flex: 1, backgroundColor: CREAM2, borderRadius: 7, padding: 7 }}>
            <Text style={{ fontSize: 9, color: MUTED, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 1 }}>Purchase via</Text>
            <Text style={{ fontSize: 11, fontWeight: "600", color: TEXT }}>{p.purchaseSources.length > 0 ? `${p.purchaseSources.length} links` : "—"}</Text>
          </View>
        </View>
        <View style={{ flexDirection: "row", gap: 6 }}>
          <TouchableOpacity style={{ flex: 1, borderWidth: 1, borderColor: BORDER, borderRadius: 8, padding: 6, alignItems: "center" }}>
            <Text style={{ fontSize: 10, color: MUTED }}>✏️ Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={{ flex: 1, borderWidth: 1, borderColor: BORDER, borderRadius: 8, padding: 6, alignItems: "center" }}>
            <Text style={{ fontSize: 10, color: MUTED }}>📋 Clone</Text>
          </TouchableOpacity>
          <TouchableOpacity style={{ flex: 1, backgroundColor: OLIVE_MID, borderRadius: 8, padding: 6, alignItems: "center" }}>
            <Text style={{ fontSize: 10, color: "#fff" }}>🔗 Links</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

export default function StepProductCatalogue() {
  const { values, setField } = useGAForm();
  const selCat = CATEGORIES.find((c) => c.id === values.selectedCategory) ?? CATEGORIES[0];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: CREAM }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      <View style={{ backgroundColor: BLUE_BG, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, marginBottom: 14 }}>
        <Text style={{ fontSize: 14 }}>🛍️</Text>
        <Text style={{ fontSize: 10, color: BLUE, flex: 1, lineHeight: 16 }}>Add each product separately with photos, sizes, purchase links, and optional location tags. Use <Text style={{ fontWeight: "700" }}>Clone</Text> to quickly duplicate similar products.</Text>
      </View>

      {values.products.length > 0 && (
        <>
          <Text style={secDiv}>Your catalogue ({values.products.length} product{values.products.length > 1 ? "s" : ""} added)</Text>
          {values.products.map((p) => <ProductCard key={p.id} p={p} />)}
        </>
      )}

      <Text style={secDiv}>Add a new product — choose category</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
        {CATEGORIES.map((cat) => {
          const sel = values.selectedCategory === cat.id;
          return (
            <TouchableOpacity key={cat.id} onPress={() => setField("selectedCategory", cat.id)}
              style={{ width: "30%", backgroundColor: sel ? OLIVE_LIGHT : "#fff", borderWidth: 1.5, borderColor: sel ? OLIVE_MID : BORDER, borderRadius: 12, padding: 10, alignItems: "center" }}>
              <Text style={{ fontSize: 22, marginBottom: 4 }}>{cat.icon}</Text>
              <Text style={{ fontSize: 9, fontWeight: "500", color: TEXT, textAlign: "center" }}>{cat.name}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <TouchableOpacity style={{ backgroundColor: OLIVE_MID, borderRadius: 10, padding: 11, alignItems: "center", marginBottom: 4 }}>
        <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>+ Add {selCat.name} Product →</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const secDiv = { fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: MUTED, marginBottom: 8, marginTop: 4, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: BORDER };
