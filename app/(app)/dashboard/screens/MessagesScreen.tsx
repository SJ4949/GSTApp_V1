import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useGetChatThreadsQuery } from "@/store/apiSlice";
import { C } from "../tokens";

const LISTING_BADGE: Record<string, { text: string; bg: string; color: string }> = {
  hotel:              { text: "🏨 Hotel",   bg: C.navy,    color: "#fff" },
  trek_guide:         { text: "🏕️ Trek",    bg: C.amberMid, color: C.amberDark },
  adventure_activity: { text: "🪂 Activity", bg: C.amberMid, color: C.amberDark },
  taxi_driver:        { text: "🚕 Cab",     bg: C.amberMid, color: C.amberDark },
  travel_agent:       { text: "✈️ Package", bg: C.navy,    color: "#fff" },
  gear_apparel:       { text: "🎒 Gear",    bg: C.greenBg, color: C.green },
  ride_rental:        { text: "🏍️ Rental",  bg: C.blueBg,  color: C.blue },
};

const FILTER_TABS = ["All", "Unread", "Bookings", "Queries", "AI Drafted"];

function initials(name: string) {
  return name.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);
}
function fmtTime(dateStr: string) {
  if (!dateStr || dateStr.startsWith("0001")) return "";
  const d = new Date(dateStr);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  }
  const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000);
  if (diffDays < 2) return "Yesterday";
  return d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}

export default function MessagesScreen() {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const { data, isLoading } = useGetChatThreadsQuery();

  const threads: any[] = (data?.data ?? []).map((t: any) => {
    const badge = LISTING_BADGE[t.listingType] ?? { text: t.listingType, bg: C.amberMid, color: C.amberDark };
    return {
      id: t.bookingId,
      bookingId: t.bookingId,
      initials: initials(t.otherPartyName),
      bg: C.greenBg,
      color: C.green,
      name: t.otherPartyName,
      time: fmtTime(t.lastMessageAt),
      preview: t.lastMessage || `${t.listingTitle} · ${t.bookingStatus}`,
      badge: badge.text + " · " + t.bookingStatus.charAt(0).toUpperCase() + t.bookingStatus.slice(1),
      badgeBg: badge.bg,
      badgeColor: badge.color,
      unread: t.unreadCount,
    };
  });

  const filteredThreads = threads.filter((thread: any) => {
    const query = searchQuery.toLowerCase().trim();
    if (activeFilter === 1 && thread.unread === 0) return false;
    if (!query) return true;
    return (
      thread.name.toLowerCase().includes(query) ||
      thread.preview.toLowerCase().includes(query) ||
      thread.badge.toLowerCase().includes(query)
    );
  });

  const usedToday = Math.min(threads.length, 5);

  const openChat = (t: any) => {
    router.push({
      pathname: "/biz/chat-detail",
      params: {
        id: t.id,
        initials: t.initials,
        bg: t.bg,
        color: t.color,
        name: t.name,
        time: t.time,
        preview: t.preview,
        badge: t.badge,
        badgeBg: t.badgeBg,
        badgeColor: t.badgeColor,
        unread: String(t.unread),
      },
    });
  };

  if (isLoading) {
    return <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: C.cream }}><ActivityIndicator color={C.amber} /></View>;
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.cream }}>
      {/* Header */}
      <View style={{ backgroundColor: C.navy, paddingTop: 48, paddingHorizontal: 16, paddingBottom: 8 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <Text style={{ fontSize: 17, fontWeight: "700", color: C.white }}>Messages</Text>
        </View>
      </View>

      <View style={{ backgroundColor: C.cream, paddingTop: 8, paddingHorizontal: 16, paddingBottom: 8 }}>
        {/* Chat limit */}
        <View style={{ backgroundColor: C.amberLight, borderRadius: 10, padding: 8, flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <Text style={{ fontSize: 10, color: "#8B6A3A" }}>{usedToday} of 5 chats used today</Text>
          <View style={{ flexDirection: "row", gap: 3 }}>
            {[1, 2, 3, 4, 5].map((d) => (
              <View key={d} style={{ width: 18, height: 6, borderRadius: 3, backgroundColor: d <= usedToday ? C.amber : C.border }} />
            ))}
          </View>
        </View>

        {/* Search */}
        <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 20, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12, paddingVertical: 8, marginBottom: 8 }}>
          <Text style={{ fontSize: 12 }}>🔍</Text>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search conversations…"
            placeholderTextColor="#B8AFA6"
            style={{ flex: 1, fontSize: 11, color: C.text, paddingVertical: 0 }}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {FILTER_TABS.map((t, i) => (
            <TouchableOpacity key={t} onPress={() => setActiveFilter(i)}
              style={{ paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1, borderColor: i === activeFilter ? C.navy : C.border, backgroundColor: i === activeFilter ? C.navy : "#fff" }}>
              <Text style={{ fontSize: 10, fontWeight: "500", color: i === activeFilter ? "#fff" : C.muted }}>{t}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <View style={{ height: 6 }} />

        {filteredThreads.length === 0 ? (
          <View style={{ alignItems: "center", paddingTop: 48 }}>
            <Text style={{ fontSize: 32, marginBottom: 10 }}>💬</Text>
            <Text style={{ fontSize: 14, fontWeight: "700", color: C.navy }}>No conversations yet</Text>
            <Text style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>Chats appear here when travellers book your listings</Text>
          </View>
        ) : filteredThreads.map((t: any) => (
          <TouchableOpacity key={t.id} onPress={() => openChat(t)}
            style={{ marginHorizontal: 16, marginBottom: 7, backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 11, flexDirection: "row", gap: 9, borderLeftWidth: t.unread > 0 ? 3 : 1.5, borderLeftColor: t.unread > 0 ? C.amber : C.border }}>
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: t.bg, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 12, fontWeight: "600", color: t.color }}>{t.initials}</Text>
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: C.text }}>{t.name}</Text>
                <Text style={{ fontSize: 9, color: C.muted }}>{t.time}</Text>
              </View>
              <Text numberOfLines={1} style={{ fontSize: 10, color: C.muted, marginBottom: 4 }}>{t.preview}</Text>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <View style={{ backgroundColor: t.badgeBg, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 }}>
                  <Text style={{ fontSize: 8, fontWeight: "600", color: t.badgeColor }}>{t.badge}</Text>
                </View>
                {t.unread > 0 && (
                  <View style={{ backgroundColor: C.amber, borderRadius: 8, minWidth: 16, height: 16, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 }}>
                    <Text style={{ fontSize: 8, fontWeight: "700", color: "#fff" }}>{t.unread}</Text>
                  </View>
                )}
              </View>
            </View>
          </TouchableOpacity>
        ))}

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}
