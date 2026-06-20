import React, { useState } from "react";
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useGetMyBookingsQuery } from "@/store/apiSlice";
import { P } from "../tokens";

const FILTER_TABS = ["All", "Upcoming", "Pending", "Completed", "Cancelled"];

const LISTING_EMOJIS: Record<string, string> = {
  hotel: "🏨", trek_guide: "🏕️", adventure_activity: "🪂",
  taxi_driver: "🚕", travel_agent: "✈️", gear_apparel: "🎒", ride_rental: "🏍️",
};
const LISTING_HERO_BG: Record<string, string> = {
  hotel: "#1a3a5c", trek_guide: "#1a6b3c", adventure_activity: P.coralDark,
  taxi_driver: "#8B6A3A", travel_agent: P.lilacDark, gear_apparel: "#2E5000", ride_rental: "#1565C0",
};

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}
function daysBetween(a: string, b: string) {
  return Math.max(1, Math.ceil((new Date(b).getTime() - new Date(a).getTime()) / 86400000));
}

function bookingToItinerary(b: any) {
  const days = daysBetween(b.checkIn, b.checkOut);
  const statusMap: Record<string, { label: string; statusBg: string; statusColor: string }> = {
    confirmed: { label: "Upcoming", statusBg: P.amberMid, statusColor: P.amberDark },
    pending:   { label: "Pending",  statusBg: P.blueBg,   statusColor: P.blue },
    completed: { label: "Completed",statusBg: P.greenBg,  statusColor: P.green },
    cancelled: { label: "Cancelled",statusBg: "#FDECEA",  statusColor: "#C62828" },
  };
  const s = statusMap[b.status] ?? statusMap.pending;
  return {
    id: b.id,
    emoji: LISTING_EMOJIS[b.listingType] ?? "✈️",
    heroBg: LISTING_HERO_BG[b.listingType] ?? "#1a3a5c",
    dest: `${b.listingTitle} · ${days} Day${days > 1 ? "s" : ""}`,
    status: s.label,
    statusBg: s.statusBg,
    statusColor: s.statusColor,
    dates: `${fmtDate(b.checkIn)}–${fmtDate(b.checkOut)}`,
    places: `${b.guests} guest${b.guests > 1 ? "s" : ""}`,
    budget: b.totalAmount ? `₹${b.totalAmount.toLocaleString("en-IN")}` : "",
  };
}

export default function PlanScreen({ onNavigate }: { onNavigate: (s: string) => void }) {
  const [activeTab, setActiveTab] = useState(0);
  const { data, isLoading } = useGetMyBookingsQuery();

  const itineraries = (data?.data?.items ?? []).map(bookingToItinerary);

  const filtered = itineraries.filter((it: any) => {
    if (activeTab === 0) return true;
    if (activeTab === 1) return it.status === "Upcoming";
    if (activeTab === 2) return it.status === "Pending";
    if (activeTab === 3) return it.status === "Completed";
    if (activeTab === 4) return it.status === "Cancelled";
    return true;
  });

  if (isLoading) {
    return <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: P.cream }}><ActivityIndicator color={P.lilac} /></View>;
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: P.cream }} showsVerticalScrollIndicator={false}>
      <View style={{ backgroundColor: P.lilac, paddingHorizontal: 18, paddingTop: 36, paddingBottom: 18 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: "serif", fontSize: 18, fontWeight: "600", color: "#fff" }}>My Itineraries</Text>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.55)", marginTop: 2 }}>Saved trip plans</Text>
          </View>
          <TouchableOpacity
            onPress={() => onNavigate("ai-planner")}
            style={{ backgroundColor: "rgba(255,255,255,0.15)", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 }}
          >
            <Text style={{ fontSize: 10, color: P.amber, fontWeight: "700" }}>+ New Plan</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 7, paddingVertical: 10 }}>
        {FILTER_TABS.map((tab, index) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(index)}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 5,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: index === activeTab ? P.lilac : P.border,
              backgroundColor: index === activeTab ? P.lilac : "#fff",
            }}
          >
            <Text style={{ fontSize: 10, fontWeight: "600", color: index === activeTab ? "#fff" : P.muted }}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {filtered.length === 0 ? (
        <View style={{ alignItems: "center", paddingTop: 48, paddingBottom: 32, paddingHorizontal: 24 }}>
          <Text style={{ fontSize: 40, marginBottom: 12 }}>🗺️</Text>
          <Text style={{ fontSize: 14, fontWeight: "700", color: P.navy, marginBottom: 4 }}>
            No {FILTER_TABS[activeTab]} bookings
          </Text>
          <Text style={{ fontSize: 11, color: P.muted, textAlign: "center", marginBottom: 20 }}>
            You don't have any {FILTER_TABS[activeTab].toLowerCase()} bookings yet.
          </Text>
          <TouchableOpacity
            onPress={() => onNavigate("ai-planner")}
            style={{ backgroundColor: P.lilac, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 10 }}
          >
            <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>🐒 Create New</Text>
          </TouchableOpacity>
        </View>
      ) : filtered.map((itinerary) => (
        <TouchableOpacity
          key={itinerary.id}
          onPress={() => onNavigate("itinerary")}
          style={{ marginHorizontal: 16, marginBottom: 10, backgroundColor: "#fff", borderWidth: 1.5, borderColor: P.border, borderRadius: 14, overflow: "hidden" }}
          activeOpacity={0.86}
        >
          <View style={{ height: 92, backgroundColor: itinerary.heroBg, justifyContent: "flex-end", padding: 10 }}>
            <Text style={{ position: "absolute", top: 16, alignSelf: "center", fontSize: 38 }}>{itinerary.emoji}</Text>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }}>
              <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>{itinerary.dest}</Text>
              <View style={{ backgroundColor: itinerary.statusBg, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 }}>
                <Text style={{ fontSize: 9, fontWeight: "700", color: itinerary.statusColor }}>{itinerary.status}</Text>
              </View>
            </View>
          </View>
          <View style={{ padding: 10 }}>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 9 }}>
              <Text style={{ fontSize: 10, color: P.muted }}>📅 {itinerary.dates}</Text>
              <Text style={{ fontSize: 10, color: P.muted }}>📍 {itinerary.places}</Text>
              {itinerary.budget ? <Text style={{ fontSize: 10, color: P.muted }}>💰 {itinerary.budget}</Text> : null}
            </View>
            <View style={{ flexDirection: "row", gap: 6 }}>
              <TouchableOpacity onPress={() => onNavigate("itinerary")} style={{ flex: 1, backgroundColor: P.lilacBg, borderRadius: 8, paddingVertical: 7, alignItems: "center" }}>
                <Text style={{ fontSize: 10, fontWeight: "700", color: P.lilac }}>{itinerary.status === "Draft" ? "✏️ Edit" : "👁 View"}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => onNavigate("map-view")} style={{ flex: 1, backgroundColor: P.blueBg, borderRadius: 8, paddingVertical: 7, alignItems: "center" }}>
                <Text style={{ fontSize: 10, fontWeight: "700", color: P.blue }}>🗺️ Map</Text>
              </TouchableOpacity>
              <TouchableOpacity style={{ flex: 1, backgroundColor: P.coralBg, borderRadius: 8, paddingVertical: 7, alignItems: "center" }}>
                <Text style={{ fontSize: 10, fontWeight: "700", color: P.coral }}>Share ↗</Text>
              </TouchableOpacity>
              <TouchableOpacity style={{ width: 34, backgroundColor: P.cream2, borderRadius: 8, paddingVertical: 7, alignItems: "center" }}>
                <Text style={{ fontSize: 10 }}>🗑</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      ))}

      <View style={{ paddingHorizontal: 16, paddingBottom: 14 }}>
        <View style={{ backgroundColor: P.lilacBg, borderWidth: 1, borderColor: P.lilacLight, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8 }}>
          <Text style={{ fontSize: 13 }}>↗</Text>
          <Text style={{ flex: 1, fontSize: 10, color: P.lilac, lineHeight: 15 }}>
            Share your itinerary directly with followers in the app - no PDF needed. They can copy it as their own plan too.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
