import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const AI_PACKS = [
  { id: "ai5", icon: "✨", title: "5 Itinerary Builds", sub: "Valid 30 days · One-time", price: "₹29" },
  { id: "ai_mo", icon: "🚀", title: "Unlimited · 1 Month", sub: "Unlimited AI builds + priority", price: "₹99", highlight: true },
  { id: "ai_yr", icon: "📅", title: "Unlimited · 1 Year", sub: "Best value · Save 50%", price: "₹599" },
];

const PHOTO_PACKS = [
  { id: "ph5", icon: "📦", title: "5 GB · 30 days", sub: "Share trip photos with followers", price: "₹49" },
  { id: "ph20", icon: "🌟", title: "20 GB · 90 days", sub: "Most popular pack", price: "₹149", highlight: true },
  { id: "ph100", icon: "♾️", title: "100 GB · 1 Year", sub: "1 year unlimited photo & video storage", price: "₹999" },
];

const GROUP_PACKS = [
  { id: "grp10", icon: "➕", title: "+10 Group Slots · 30 days", sub: "Join up to 25 groups simultaneously", price: "₹29" },
  { id: "grp_ul", icon: "🚀", title: "Unlimited Groups · 3 months", sub: "No group limit for 90 days", price: "₹79", highlight: true },
];

function PackCard({ icon, title, sub, price, highlight }: { icon: string; title: string; sub: string; price: string; highlight?: boolean }) {
  return (
    <View style={{
      flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#fff",
      borderWidth: 1.5, borderColor: highlight ? P.lilac : P.border,
      borderRadius: 12, padding: 11, marginBottom: 8,
      ...(highlight ? { backgroundColor: P.lilacBg } : {}),
    }}>
      <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: highlight ? P.lilacLight : P.coralBg, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ fontSize: 18 }}>{icon}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 12, fontWeight: "600", color: P.text }}>{title}</Text>
        <Text style={{ fontSize: 10, color: P.muted }}>{sub}</Text>
      </View>
      <Text style={{ fontSize: 12, fontWeight: "700", color: highlight ? P.lilac : P.coral }}>{price}</Text>
    </View>
  );
}

function SectionHead({ title, note }: { title: string; note?: string }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6 }}>
      <Text style={{ fontSize: 12, fontWeight: "600", color: P.navy }}>{title}</Text>
      {note && <Text style={{ fontSize: 9, color: P.muted }}>{note}</Text>}
    </View>
  );
}

export default function PremiumScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={P.lilac} />
      <View style={{ backgroundColor: P.lilac, paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 10 }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>Premium Features</Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.6)" }}>Unlock more of StayDirect</Text>
        </View>
      </View>

      <ScrollView style={{ flex: 1, backgroundColor: P.cream }} showsVerticalScrollIndicator={false}>
        {/* AI usage bar */}
        <View style={{ margin: 14, backgroundColor: P.navy, borderRadius: 14, padding: 13 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>🤖 AI Itinerary Usage</Text>
            <Text style={{ fontSize: 10, color: P.amber }}>Free Plan</Text>
          </View>
          <View style={{ height: 8, backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 20, marginBottom: 6, overflow: "hidden" }}>
            <View style={{ height: "100%", width: "66%", backgroundColor: P.coral, borderRadius: 20 }} />
          </View>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.6)" }}>2 of 3 builds used this month</Text>
            <Text style={{ fontSize: 10, color: P.amber, fontWeight: "600" }}>1 remaining</Text>
          </View>
        </View>

        {/* AI packs */}
        <SectionHead title="AI Itinerary Packs" />
        <View style={{ paddingHorizontal: 16 }}>
          {AI_PACKS.map((p) => <PackCard key={p.id} {...p} />)}
        </View>

        {/* Photo storage packs */}
        <SectionHead title="📸 Photo Storage Packs" />
        <View style={{ paddingHorizontal: 16 }}>
          {PHOTO_PACKS.map((p) => <PackCard key={p.id} {...p} />)}
        </View>

        {/* Group join packs */}
        <SectionHead title="👥 Group Join Packs" note="Free: up to 15 groups" />
        <View style={{ marginHorizontal: 16, marginBottom: 6, backgroundColor: P.amberLight, borderWidth: 1, borderColor: P.amberMid, borderRadius: 10, padding: 9, flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
          <Text style={{ fontSize: 14 }}>👥</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 10, fontWeight: "600", color: "#8B6A3A" }}>You are in 11 of 15 free groups</Text>
            <Text style={{ fontSize: 9, color: P.muted }}>Purchase a pack to join more groups simultaneously</Text>
          </View>
        </View>
        <View style={{ marginHorizontal: 16, marginBottom: 4 }}>
          <View style={{ height: 5, backgroundColor: P.cream2, borderRadius: 3, overflow: "hidden" }}>
            <View style={{ height: "100%", width: "73%", backgroundColor: P.amber, borderRadius: 3 }} />
          </View>
        </View>
        <View style={{ paddingHorizontal: 16 }}>
          {GROUP_PACKS.map((p) => <PackCard key={p.id} {...p} />)}
        </View>

        {/* Full premium banner */}
        <View style={{ margin: 16, marginBottom: 14, backgroundColor: P.lilac, borderRadius: 14, padding: 14 }}>
          <Text style={{ fontFamily: "serif", fontSize: 16, color: "#fff", marginBottom: 4 }}>StayDirect Premium</Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.7)", marginBottom: 10 }}>Everything unlimited — AI, photos, groups, and more</Text>
          {[
            "Unlimited AI itinerary builds",
            "50 GB photo storage",
            "Priority group matching",
            "Unlimited group joins (no 15-group cap)",
            "Offline itinerary access",
            "Mango AI — unlimited chat",
          ].map((f) => (
            <Text key={f} style={{ fontSize: 10, color: "rgba(255,255,255,0.8)", marginBottom: 4 }}>✓ {f}</Text>
          ))}
          <TouchableOpacity style={{ marginTop: 10, backgroundColor: "#fff", borderRadius: 10, padding: 11, alignItems: "center" }}>
            <Text style={{ fontSize: 12, fontWeight: "700", color: P.lilac }}>Get Premium · ₹199/month 🌟</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
