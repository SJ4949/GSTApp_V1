// Step 9: Review & Go Live
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useGAForm } from "../form/GearAppFormik";
import { AMBER, BLUE, BLUE_BG, BORDER, CREAM, CREAM2, GREEN, GREEN_BG, MUTED, OLIVE_ACCENT, OLIVE_LIGHT, OLIVE_MID, OLIVE_PALE, TEXT } from "../constants/colors";

const LEGAL_TOGGLES = [
  { field: "agreedTerms",        title: "Platform Terms & Conditions",           sub: "Seller listing guidelines and marketplace agreement" },
  { field: "agreedAuthenticity", title: "Product authenticity declaration",       sub: "All listed products are genuine and accurately described" },
  { field: "agreedPrivacy",      title: "Buyer data privacy policy (DPDP 2023)", sub: "Buyer information handled per data protection laws" },
  { field: "agreedLinkAccuracy", title: "Purchase link accuracy commitment",      sub: "All external links are valid and lead to accurate product pages" },
];

const SELLER_TYPE_LABELS: Record<string, string> = {
  brand: "Brand / Online Store", local_shop: "Local Gear Shop",
  manufacturer: "Manufacturer / Wholesaler", reseller: "Reseller / Affiliate",
};

function Toggle({ value, onToggle }: { value: boolean; onToggle: () => void }) {
  return (
    <TouchableOpacity onPress={onToggle} style={{ width: 38, height: 22, borderRadius: 11, backgroundColor: value ? OLIVE_MID : "#BEC8AE", position: "relative" }}>
      <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: "#fff", position: "absolute", top: 2, left: value ? 18 : 2 }} />
    </TouchableOpacity>
  );
}

export default function StepReviewSubmit() {
  const { values, setField } = useGAForm();

  const uploadedDocs = values.documents.filter((d) => d.status === "uploaded").length;
  const allReady = values.products.filter((p) => p.status === "live").length;
  const drafts   = values.products.filter((p) => p.status !== "live").length;

  const SUMMARY = [
    { key: "Seller ID",       val: values.sellerId,                          color: OLIVE_ACCENT },
    { key: "Store name",      val: values.storeName || "—" },
    { key: "Seller type",     val: SELLER_TYPE_LABELS[values.sellerType] ?? values.sellerType },
    { key: "Products listed", val: `${values.products.length} (${allReady} ready, ${drafts} draft)`, color: drafts > 0 ? AMBER : GREEN },
    { key: "Purchase sources",val: values.productDetails.purchaseSources?.map((s) => s.displayLabel).join(", ") || "—", color: OLIVE_ACCENT },
    { key: "Location tags",   val: values.productDetails.regionTags?.join(", ") || "—", color: OLIVE_ACCENT },
    { key: "Trek tags",       val: values.productDetails.trekTags?.length ? `${values.productDetails.trekTags.length} treks tagged` : "—", color: OLIVE_ACCENT },
    { key: "Seller docs",     val: `${uploadedDocs} of ${values.documents.length} uploaded`, color: uploadedDocs < 4 ? AMBER : GREEN },
    { key: "Status after submit", val: "Pending review", color: GREEN },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: CREAM }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      {/* Seller preview card */}
      <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: BORDER, borderRadius: 16, overflow: "hidden", marginBottom: 14 }}>
        <View style={{ height: 90, backgroundColor: "#C8D8B8", alignItems: "center", justifyContent: "center", position: "relative" }}>
          <Text style={{ fontSize: 36 }}>🎒</Text>
          <View style={{ position: "absolute", top: 8, right: 8, backgroundColor: OLIVE_MID, borderRadius: 5, paddingHorizontal: 8, paddingVertical: 3 }}>
            <Text style={{ fontSize: 9, fontWeight: "700", color: "#fff" }}>✓ VERIFIED READY</Text>
          </View>
        </View>
        {/* Avatar */}
        <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: OLIVE_MID, borderWidth: 3, borderColor: "#fff", alignItems: "center", justifyContent: "center", position: "absolute", top: 60, left: 16 }}>
          <Text style={{ fontSize: 22 }}>🏬</Text>
        </View>
        <View style={{ paddingTop: 36, paddingHorizontal: 14, paddingBottom: 14 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 4 }}>
            <Text style={{ fontSize: 15, fontWeight: "600", color: TEXT }}>{values.storeName || "Your Store Name"}</Text>
            <View style={{ backgroundColor: OLIVE_LIGHT, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 }}>
              <Text style={{ fontSize: 9, fontWeight: "600", color: OLIVE_MID }}>{values.sellerId}</Text>
            </View>
          </View>
          <Text style={{ fontSize: 11, color: MUTED, marginBottom: 8 }}>{SELLER_TYPE_LABELS[values.sellerType]} · {values.yearsOfOperation} · {values.city || "Location"}</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 5, marginBottom: 10 }}>
            {values.productCategories.slice(0, 4).map((c, i) => (
              <View key={i} style={{ backgroundColor: OLIVE_LIGHT, borderRadius: 5, paddingHorizontal: 8, paddingVertical: 3 }}>
                <Text style={{ fontSize: 9, fontWeight: "600", color: OLIVE_MID }}>{c}</Text>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: "row", gap: 16 }}>
            {[["—","Rating"],[`${values.products.length}`,"Products"],[`${values.productDetails.purchaseSources?.length ?? 0}`,"Sources"],[(values.productDetails.regionTags?.length ?? 0) > 0 ? "✓" : "—","Regions"]].map(([v, l]) => (
              <View key={l} style={{ alignItems: "center" }}>
                <Text style={{ fontSize: 14, fontWeight: "600", color: OLIVE_MID }}>{v}</Text>
                <Text style={{ fontSize: 9, color: MUTED }}>{l}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Products summary */}
      {values.products.length > 0 && (
        <>
          <Text style={secDiv}>Products ({values.products.length} listed)</Text>
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
            {values.products.slice(0, 3).map((p) => (
              <View key={p.id} style={{ flex: 1, minWidth: 80, backgroundColor: "#fff", borderWidth: 1.5, borderColor: p.status === "live" ? GREEN : AMBER, borderRadius: 12, padding: 8, alignItems: "center" }}>
                <Text style={{ fontSize: 18, marginBottom: 2 }}>🎒</Text>
                <Text style={{ fontSize: 10, fontWeight: "600", color: TEXT, textAlign: "center" }} numberOfLines={1}>{p.name}</Text>
                <Text style={{ fontSize: 9, fontWeight: "600", color: p.status === "live" ? GREEN : AMBER, marginTop: 2 }}>{p.status === "live" ? "🟢 Ready" : "⚠️ Draft"}</Text>
              </View>
            ))}
          </View>
        </>
      )}

      {/* Summary */}
      <Text style={secDiv}>Store summary</Text>
      <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: BORDER, borderRadius: 14, padding: 14, marginBottom: 12 }}>
        {SUMMARY.map((row) => (
          <View key={row.key} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: CREAM2 }}>
            <Text style={{ fontSize: 11, color: MUTED }}>{row.key}</Text>
            <Text style={{ fontSize: 11, fontWeight: "500", color: row.color ?? TEXT }}>{row.val}</Text>
          </View>
        ))}
      </View>

      {/* Action required */}
      {uploadedDocs < 4 && (
        <View style={{ backgroundColor: "#FDF8F1", borderWidth: 1.5, borderColor: AMBER, borderRadius: 14, padding: 12, marginBottom: 12 }}>
          <Text style={{ fontSize: 12, fontWeight: "600", color: "#C47E2A", marginBottom: 8 }}>⚠️ Complete before submitting</Text>
          <Text style={{ fontSize: 11, color: MUTED, lineHeight: 20 }}>
            {values.documents.slice(0, 4).filter((d) => d.status !== "uploaded").map((d) => `• Upload ${d.name} (mandatory)\n`).join("")}
          </Text>
        </View>
      )}

      {/* Legal agreements */}
      <Text style={secDiv}>Legal agreements *</Text>
      {LEGAL_TOGGLES.map((row) => (
        <View key={row.field} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#fff", borderWidth: 1.5, borderColor: BORDER, borderRadius: 10, padding: 11, marginBottom: 8 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: "500", color: TEXT }}>{row.title}</Text>
            <Text style={{ fontSize: 10, color: MUTED }}>{row.sub}</Text>
          </View>
          <Toggle value={(values as any)[row.field]} onToggle={() => setField(row.field, !(values as any)[row.field])} />
        </View>
      ))}
      <Text style={{ fontSize: 10, color: MUTED, backgroundColor: CREAM2, borderRadius: 8, padding: 10, lineHeight: 16, marginVertical: 6 }}>
        StayDirect is a product discovery platform. All purchases are completed on the seller's linked platform. StayDirect does not process transactions or hold payments for gear / apparel listings.
      </Text>
      <View style={{ backgroundColor: BLUE_BG, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8 }}>
        <Text style={{ fontSize: 14 }}>⏱️</Text>
        <Text style={{ fontSize: 10, color: "#1565C0", flex: 1, lineHeight: 16 }}>Listings are reviewed within <Text style={{ fontWeight: "700" }}>24–48 hours</Text>. Once approved, products will appear in relevant search results, trek pages, and regional gear sections.</Text>
      </View>
    </ScrollView>
  );
}

const secDiv = { fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: MUTED, marginBottom: 8, marginTop: 4, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: BORDER };
