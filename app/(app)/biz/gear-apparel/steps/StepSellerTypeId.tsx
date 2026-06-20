// Step 1: Seller Type & Unique ID
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useGAForm } from "../form/GearAppFormik";
import { AMBER, BORDER, BLUE, BLUE_BG, CREAM, CREAM2, MUTED, NAVY, OLIVE_ACCENT, OLIVE_LIGHT, OLIVE_MID, OLIVE_PALE, TEXT } from "../constants/colors";

const SELLER_TYPES = [
  { id: "brand",        icon: "🏬", name: "Brand / Online Store",       desc: "Own brand, D2C store, or established online retailer" },
  { id: "local_shop",   icon: "🏪", name: "Local Gear Shop",            desc: "Physical shop with trekking / adventure gear" },
  { id: "manufacturer", icon: "🏭", name: "Manufacturer / Wholesaler",  desc: "Makes or bulk-supplies outdoor clothing & gear" },
  { id: "reseller",     icon: "🤝", name: "Reseller / Affiliate",       desc: "Curates or resells other brands — links buyers to sources" },
];

const PRODUCT_CATS = [
  "🥾 Trekking Footwear", "🧥 Jackets & Layers", "🎒 Backpacks & Bags",
  "🩳 Trek Pants & Shorts", "🧤 Gloves & Accessories", "⛺ Tents & Shelter",
  "🛏️ Sleeping Bags", "🧢 Headwear", "🔦 Gear & Tools",
  "🩺 First Aid Kits", "🌊 Watersports Gear", "🚵 Cycling Gear",
];
const YEARS = ["Just started", "1 – 3 years", "3 – 7 years", "7+ years"];

export default function StepSellerTypeId() {
  const { values, setField } = useGAForm();

  function toggleCat(c: string) {
    const next = values.productCategories.includes(c)
      ? values.productCategories.filter((x) => x !== c)
      : [...values.productCategories, c];
    setField("productCategories", next);
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: CREAM }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
      {/* Seller ID banner */}
      <View style={{ backgroundColor: NAVY, paddingHorizontal: 16, paddingVertical: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <View>
          <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.5)", marginBottom: 2 }}>Your Unique Seller ID</Text>
          <Text style={{ fontSize: 13, fontWeight: "600", color: OLIVE_ACCENT, letterSpacing: 1.2, fontFamily: "monospace" }}>{values.sellerId}</Text>
        </View>
        <Text style={{ fontSize: 10, color: AMBER }}>Copy ID</Text>
      </View>

      <View style={{ padding: 16 }}>
        <View style={{ backgroundColor: BLUE_BG, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, marginBottom: 14 }}>
          <Text style={{ fontSize: 14 }}>🪪</Text>
          <Text style={{ fontSize: 10, color: BLUE, flex: 1, lineHeight: 16 }}>Your Seller ID <Text style={{ fontWeight: "700" }}>{values.sellerId}</Text> is permanent. Buyers can find and follow your store directly using this ID.</Text>
        </View>

        {SELLER_TYPES.map((t) => {
          const sel = values.sellerType === t.id;
          return (
            <TouchableOpacity key={t.id} onPress={() => setField("sellerType", t.id)}
              style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: sel ? OLIVE_LIGHT : "#fff", borderRadius: 14, borderWidth: 1.5, borderColor: sel ? OLIVE_MID : BORDER, padding: 13, marginBottom: 9 }}>
              <View style={{ width: 42, height: 42, borderRadius: 11, backgroundColor: sel ? OLIVE_PALE : CREAM2, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: 20 }}>{t.icon}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: "500", color: TEXT, marginBottom: 2 }}>{t.name}</Text>
                <Text style={{ fontSize: 10, color: MUTED }}>{t.desc}</Text>
              </View>
              <View style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: sel ? OLIVE_MID : BORDER, backgroundColor: sel ? OLIVE_MID : "transparent", alignItems: "center", justifyContent: "center" }}>
                {sel && <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: "#fff" }} />}
              </View>
            </TouchableOpacity>
          );
        })}

        <Text style={secDiv}>Product categories you offer *</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
          {PRODUCT_CATS.map((c) => {
            const on = values.productCategories.includes(c);
            return (
              <TouchableOpacity key={c} onPress={() => toggleCat(c)}
                style={{ paddingHorizontal: 11, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? OLIVE_MID : BORDER, backgroundColor: on ? OLIVE_MID : "#fff" }}>
                <Text style={{ fontSize: 10, color: on ? "#fff" : TEXT }}>{c}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={secDiv}>Years of operation *</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {YEARS.map((y) => {
            const on = values.yearsOfOperation === y;
            return (
              <TouchableOpacity key={y} onPress={() => setField("yearsOfOperation", y)}
                style={{ paddingHorizontal: 11, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? OLIVE_MID : BORDER, backgroundColor: on ? OLIVE_MID : "#fff" }}>
                <Text style={{ fontSize: 10, color: on ? "#fff" : TEXT }}>{y}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const secDiv = { fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: MUTED, marginBottom: 8, marginTop: 2, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: BORDER };
