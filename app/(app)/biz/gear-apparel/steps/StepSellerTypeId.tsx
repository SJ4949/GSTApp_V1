// Step 1: Seller Type & Unique ID
import { Icon, IconName } from "@/components/ui/Icon";
import { TypeCard } from "@/components/ui/TypeCard";
import { UniqueIdBanner } from "@/components/ui/UniqueIdBanner";
import React from "react";
import { Clipboard, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useGAForm } from "../form/GearAppFormik";
import { StepColors, useStepColors } from "@/theme/stepColors";

const SELLER_TYPES = [
  { id: "brand",        icon: "shop", name: "Brand / Online Store",       desc: "Own brand, D2C store, or established online retailer" },
  { id: "local_shop",   icon: "shop", name: "Local Gear Shop",            desc: "Physical shop with trekking / adventure gear" },
  { id: "manufacturer", icon: "factory", name: "Manufacturer / Wholesaler",  desc: "Makes or bulk-supplies outdoor clothing & gear" },
  { id: "reseller",     icon: "handshake", name: "Reseller / Affiliate",       desc: "Curates or resells other brands — links buyers to sources" },
];

const PRODUCT_CATS = [
  "🥾 Trekking Footwear", "🧥 Jackets & Layers", "🎒 Backpacks & Bags",
  "🩳 Trek Pants & Shorts", "🧤 Gloves & Accessories", "⛺ Tents & Shelter",
  "🛏️ Sleeping Bags", "🧢 Headwear", "🔦 Gear & Tools",
  "🩺 First Aid Kits", "🌊 Watersports Gear", "🚵 Cycling Gear",
];
const YEARS = ["Just started", "1 – 3 years", "3 – 7 years", "7+ years"];

export default function StepSellerTypeId() {
  const C = useStepColors();
  const { values, setField } = useGAForm();

  function toggleCat(c: string) {
    const next = values.productCategories.includes(c)
      ? values.productCategories.filter((x) => x !== c)
      : [...values.productCategories, c];
    setField("productCategories", next);
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={{ padding: 16 }}>
        <UniqueIdBanner label="Your unique seller ID" id={values.sellerId} />
        <View style={{ backgroundColor: C.blueBg, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, marginBottom: 14 }}>
          <Text style={{ fontSize: 14 }}>🪪</Text>
          <Text style={{ fontSize: 10, color: C.blue, flex: 1, lineHeight: 16 }}>Your Seller ID <Text style={{ fontWeight: "700" }}>{values.sellerId}</Text> is permanent. Buyers can find and follow your store directly using this ID.</Text>
        </View>

        {SELLER_TYPES.map((t) => (
          <TypeCard
            key={t.id}
            icon={t.icon as IconName}
            title={t.name}
            desc={t.desc}
            selected={values.sellerType === t.id}
            onPress={() => setField("sellerType", t.id)}
          />
        ))}

        <Text style={secDiv(C)}>Product categories you offer *</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
          {PRODUCT_CATS.map((c) => {
            const on = values.productCategories.includes(c);
            return (
              <TouchableOpacity key={c} onPress={() => toggleCat(c)}
                style={{ paddingHorizontal: 11, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? C.forestMid : C.border, backgroundColor: on ? C.forestMid : C.surface }}>
                <Text style={{ fontSize: 10, color: on ? "#fff" : C.text }}>{c}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={secDiv(C)}>Years of operation *</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {YEARS.map((y) => {
            const on = values.yearsOfOperation === y;
            return (
              <TouchableOpacity key={y} onPress={() => setField("yearsOfOperation", y)}
                style={{ paddingHorizontal: 11, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: on ? C.forestMid : C.border, backgroundColor: on ? C.forestMid : C.surface }}>
                <Text style={{ fontSize: 10, color: on ? "#fff" : C.text }}>{y}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const secDiv = (C: StepColors) => ({ fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: C.muted, marginBottom: 8, marginTop: 2, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border });
