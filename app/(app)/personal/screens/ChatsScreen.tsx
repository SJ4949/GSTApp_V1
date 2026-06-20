import React, { useState } from "react";
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useGetChatThreadsQuery } from "@/store/apiSlice";
import { P } from "../tokens";

const FILTER_TABS = ["All", "Business 🏢", "Unread"];

const LISTING_TYPE_LABEL: Record<string, string> = {
  hotel: "🏨 Hotel", trek_guide: "🏕️ Trek", adventure_activity: "🪂 Activity",
  taxi_driver: "🚕 Cab", travel_agent: "✈️ Package", gear_apparel: "🎒 Gear", ride_rental: "🏍️ Rental",
};

function initials(name: string) {
  return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}
function fmtTime(dateStr: string) {
  if (!dateStr || dateStr.startsWith("0001")) return "";
  const d = new Date(dateStr);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  }
  return d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}

export default function ChatsScreen({ onNavigate }: { onNavigate: (s: string) => void }) {
  const [activeTab, setActiveTab] = useState(0);
  const { data, isLoading } = useGetChatThreadsQuery();

  const threads: any[] = (data?.data ?? []).map((t: any) => ({
    id: t.bookingId,
    bookingId: t.bookingId,
    initials: initials(t.otherPartyName),
    bg: P.amberMid,
    color: P.amberDark,
    type: "B",
    typeBg: P.amber,
    name: t.otherPartyName,
    time: fmtTime(t.lastMessageAt),
    preview: t.lastMessage || `${t.listingTitle} · ${t.bookingStatus}`,
    tags: [LISTING_TYPE_LABEL[t.listingType] ?? t.listingType, `✓ ${t.bookingStatus}`],
    unread: t.unreadCount,
    unreadBg: P.amber,
    unread2: false,
    category: "business",
  }));

  const unreadCount = threads.reduce((s: number, t: any) => s + (t.unread > 0 ? 1 : 0), 0);
  const BADGES: Record<string, number> = {
    "All": threads.length,
    "Business 🏢": threads.filter((t) => t.category === "business").length,
    "Unread": unreadCount,
  };

  const filteredThreads = threads.filter((t: any) => {
    if (activeTab === 0) return true;
    if (activeTab === 1) return t.category === "business";
    if (activeTab === 2) return t.unread > 0;
    return true;
  });

  function threadNav(thread: any) {
    onNavigate("booking-chat");
  }

  if (isLoading) {
    return <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" }}><ActivityIndicator color={P.coral} /></View>;
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      {/* Header */}
      <View style={{ backgroundColor: "#fff", paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <Text style={{ fontSize: 18, fontWeight: "800", color: P.navy }}>Chats</Text>
          <TouchableOpacity onPress={() => onNavigate("search-discover")}
            style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: P.coral,
              alignItems: "center", justifyContent: "center" }}>
            <Text style={{ fontSize: 16, color: "#fff" }}>+</Text>
          </TouchableOpacity>
        </View>
        {/* Search */}
        <View style={{ backgroundColor: P.cream2, borderRadius: 20, padding: 9, flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <Text style={{ fontSize: 13, color: P.muted }}>🔍</Text>
          <Text style={{ fontSize: 11, color: "#B8AFA6" }}>Search conversations…</Text>
        </View>
        {/* Filter tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: "row", gap: 6 }}>
            {FILTER_TABS.map((tab, i) => (
              <TouchableOpacity key={tab} onPress={() => setActiveTab(i)}
                style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 10, paddingVertical: 5,
                  borderRadius: 20, backgroundColor: i === activeTab ? P.navy : "#fff",
                  borderWidth: 1, borderColor: i === activeTab ? P.navy : P.border, gap: 4 }}>
                <Text style={{ fontSize: 10, fontWeight: i === activeTab ? "700" : "400",
                  color: i === activeTab ? "#fff" : P.muted }}>{tab}</Text>
                {BADGES[tab] > 0 && (
                  <View style={{ backgroundColor: i === activeTab ? P.coral : P.coralBg, borderRadius: 10, paddingHorizontal: 5, paddingVertical: 1 }}>
                    <Text style={{ fontSize: 8, fontWeight: "700", color: i === activeTab ? "#fff" : P.coral }}>{BADGES[tab]}</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Thread list */}
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {filteredThreads.length === 0 ? (
          <View style={{ alignItems: "center", paddingTop: 48, paddingBottom: 32 }}>
            <Text style={{ fontSize: 32, marginBottom: 10 }}>💬</Text>
            <Text style={{ fontSize: 14, fontWeight: "700", color: P.navy, marginBottom: 4 }}>No conversations</Text>
            <Text style={{ fontSize: 11, color: P.muted }}>Nothing in this category yet</Text>
          </View>
        ) : (
          filteredThreads.map((t) => (
          <TouchableOpacity key={t.id} onPress={() => threadNav(t)}
            style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 11,
              borderBottomWidth: 1, borderBottomColor: P.cream2, gap: 10,
              backgroundColor: t.unread > 0 ? (t.unread2 ? P.lilacBg : P.amberLight) : "#fff",
            }} activeOpacity={0.7}>
            {/* Avatar */}
            <View style={{ position: "relative" }}>
              <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: t.bg,
                alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: t.id.includes("1") || t.id.includes("3") || t.id.includes("5") ? 20 : 13,
                  fontWeight: "700", color: t.color }}>{t.initials}</Text>
              </View>
              {/* Type dot */}
              <View style={{ position: "absolute", bottom: -2, right: -2, width: 16, height: 16, borderRadius: 8,
                backgroundColor: t.typeBg, borderWidth: 2, borderColor: "#fff",
                alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: 7, color: "#fff", fontWeight: "800" }}>{t.type}</Text>
              </View>
            </View>
            {/* Body */}
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 2 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: P.text }}>{t.name}</Text>
                <Text style={{ fontSize: 9, color: P.muted }}>{t.time}</Text>
              </View>
              <Text style={{ fontSize: 10, color: P.muted, marginBottom: 4 }} numberOfLines={1}>{t.preview}</Text>
              <View style={{ flexDirection: "row", gap: 5, alignItems: "center" }}>
                <View style={{ backgroundColor: P.cream2, borderRadius: 4, paddingHorizontal: 5, paddingVertical: 2 }}>
                  <Text style={{ fontSize: 8, color: P.muted }}>{t.tags[0]}</Text>
                </View>
                {t.unread > 0 && (
                  <View style={{ backgroundColor: t.unreadBg, borderRadius: 10, minWidth: 16, height: 16,
                    alignItems: "center", justifyContent: "center", paddingHorizontal: 4, marginLeft: "auto" }}>
                    <Text style={{ fontSize: 8, fontWeight: "700", color: "#fff" }}>{t.unread}</Text>
                  </View>
                )}
              </View>
            </View>
          </TouchableOpacity>
          ))
        )}
        <View style={{ height: 12 }} />
      </ScrollView>
    </View>
  );
}
