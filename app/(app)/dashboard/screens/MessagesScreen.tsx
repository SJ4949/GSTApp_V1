import { GlassCard } from "@/components/ui/GlassCard";
import { GradientHeader } from "@/components/ui/GradientHeader";
import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { SkeletonGroup } from "@/components/ui/Skeleton";
import { useGetChatThreadsQuery } from "@/store/apiSlice";
import { font, headerGradient, motion, radius, space, useTheme } from "@/theme";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";

const LISTING_BADGE: Record<string, { text: string; icon: IconName }> = {
  hotel:              { text: "Hotel",   icon: "hotel" },
  trek_guide:         { text: "Trek",    icon: "trek_guide" },
  adventure_activity: { text: "Activity", icon: "adventure_activity" },
  taxi_driver:        { text: "Cab",     icon: "taxi_driver" },
  travel_agent:       { text: "Package", icon: "travel_agent" },
  gear_apparel:       { text: "Gear",    icon: "gear_apparel" },
  ride_rental:        { text: "Rental",  icon: "ride_rental" },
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
  const { t } = useTheme();
  const [activeFilter, setActiveFilter] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const { data, isLoading } = useGetChatThreadsQuery(undefined, { pollingInterval: 30_000 });

  const threads: any[] = (data?.data ?? []).map((th: any) => {
    const badge = LISTING_BADGE[th.listingType] ?? { text: th.listingType, icon: "listings" as IconName };
    return {
      id: th.bookingId,
      bookingId: th.bookingId,
      initials: initials(th.otherPartyName),
      bg: t.accentDim,
      color: t.accent,
      name: th.otherPartyName,
      time: fmtTime(th.lastMessageAt),
      preview: th.lastMessage || `${th.listingTitle} · ${th.bookingStatus}`,
      badge: badge.text + " · " + th.bookingStatus.charAt(0).toUpperCase() + th.bookingStatus.slice(1),
      badgeIcon: badge.icon,
      badgeBg: t.accentDim,
      badgeColor: t.accent,
      unread: th.unreadCount,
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

  const openChat = (th: any) => {
    router.push({
      pathname: "/biz/chat-detail",
      params: {
        id: th.id,
        initials: th.initials,
        bg: th.bg,
        color: th.color,
        name: th.name,
        time: th.time,
        preview: th.preview,
        badge: th.badge,
        badgeBg: th.badgeBg,
        badgeColor: th.badgeColor,
        unread: String(th.unread),
      },
    });
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: t.ground }}>
        <GradientHeader safeTop={false}>
          <Text style={{ fontFamily: font.display, fontSize: 17, color: headerGradient.text }}>
            Messages
          </Text>
        </GradientHeader>
        <View style={{ padding: space.lg }}>
          <SkeletonGroup rows={6} height={64} />
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.ground }}>
      {/* ── Header ── */}
      <GradientHeader safeTop={false}>
        <Text style={{ fontFamily: font.display, fontSize: 17, color: headerGradient.text }}>
          Messages
        </Text>
      </GradientHeader>

      <View style={{ paddingTop: 8, paddingHorizontal: space.lg, paddingBottom: 8 }}>
        {/* Chat limit meter */}
        <Reveal>
          <GlassCard
            padded={false}
            style={{
              padding: 8, marginBottom: 8, flexDirection: "row",
              justifyContent: "space-between", alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 10, fontFamily: font.bodySemi, color: t.muted }}>
              {usedToday} of 5 chats used today
            </Text>
            <View style={{ flexDirection: "row", gap: 3 }}>
              {[1, 2, 3, 4, 5].map((d) => (
                <View
                  key={d}
                  style={{
                    width: 18, height: 6, borderRadius: 3,
                    backgroundColor: d <= usedToday ? t.warm : t.line,
                  }}
                />
              ))}
            </View>
          </GlassCard>
        </Reveal>

        {/* Search */}
        <Reveal delay={motion.stagger * 0.5}>
          <View
            style={{
              backgroundColor: t.surface, borderWidth: 1, borderColor: t.line,
              borderRadius: radius.pill, flexDirection: "row", alignItems: "center",
              gap: 8, paddingHorizontal: 12, paddingVertical: 8, marginBottom: 8,
            }}
          >
            <Icon name="search" size={14} color={t.muted} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search conversations…"
              placeholderTextColor={t.faint}
              style={{ flex: 1, fontSize: 11.5, fontFamily: font.bodyMedium, color: t.text, paddingVertical: 0 }}
            />
          </View>
        </Reveal>

        {/* Filter pills */}
        <Reveal delay={motion.stagger}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            {FILTER_TABS.map((f, i) => (
              <TouchableOpacity
                key={f}
                onPress={() => setActiveFilter(i)}
                style={{
                  paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.pill,
                  borderWidth: 1,
                  borderColor: i === activeFilter ? t.accent : t.line,
                  backgroundColor: i === activeFilter ? t.accent : t.surface,
                }}
              >
                <Text
                  style={{
                    fontSize: 10, fontFamily: font.bodySemi,
                    color: i === activeFilter ? t.onAccent : t.muted,
                  }}
                >
                  {f}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Reveal>
      </View>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <View style={{ height: 6 }} />

        {filteredThreads.length === 0 ? (
          <Reveal delay={motion.stagger}>
            {/* Designed empty state: one illustration, one sentence */}
            <View style={{ alignItems: "center", paddingTop: 48, paddingHorizontal: 32 }}>
              <View
                style={{
                  width: 64, height: 64, borderRadius: radius.pill,
                  backgroundColor: t.accentDim,
                  alignItems: "center", justifyContent: "center", marginBottom: 12,
                }}
              >
                <Icon name="messages" size={30} color={t.accent} />
              </View>
              <Text style={{ fontSize: 14.5, fontFamily: font.displaySemi, color: t.text }}>
                No conversations yet
              </Text>
              <Text
                style={{
                  fontSize: 11, fontFamily: font.bodyMedium, color: t.muted,
                  marginTop: 4, textAlign: "center",
                }}
              >
                Chats appear here when travellers book your listings
              </Text>
            </View>
          </Reveal>
        ) : filteredThreads.map((th: any, i: number) => (
          <Reveal key={th.id} delay={motion.stagger * Math.min(i, 6) * 0.5} duration={300}>
            <PressableScale haptic={false} onPress={() => openChat(th)}>
              <GlassCard
                padded={false}
                style={{
                  marginHorizontal: space.lg, marginBottom: 7, padding: 11,
                  flexDirection: "row", gap: 9,
                  borderLeftWidth: th.unread > 0 ? 3 : 1,
                  borderLeftColor: th.unread > 0 ? t.accent : t.line,
                }}
              >
                <View
                  style={{
                    width: 36, height: 36, borderRadius: radius.pill,
                    backgroundColor: t.accentDim,
                    alignItems: "center", justifyContent: "center",
                  }}
                >
                  <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: t.accent }}>
                    {th.initials}
                  </Text>
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
                    <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: t.text }}>
                      {th.name}
                    </Text>
                    <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.faint }}>
                      {th.time}
                    </Text>
                  </View>
                  <Text
                    numberOfLines={1}
                    style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: t.muted, marginBottom: 4 }}
                  >
                    {th.preview}
                  </Text>
                  <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                    <View
                      style={{
                        flexDirection: "row", alignItems: "center", gap: 4,
                        backgroundColor: t.accentDim, borderRadius: radius.pill,
                        paddingHorizontal: 8, paddingVertical: 3,
                      }}
                    >
                      <Icon name={th.badgeIcon} size={10} color={t.accent} />
                      <Text style={{ fontSize: 8, fontFamily: font.bodyBold, color: t.accent }}>
                        {th.badge}
                      </Text>
                    </View>
                    {th.unread > 0 && (
                      <View
                        style={{
                          backgroundColor: t.warm, borderRadius: radius.pill,
                          minWidth: 16, height: 16, alignItems: "center",
                          justifyContent: "center", paddingHorizontal: 4,
                        }}
                      >
                        <Text style={{ fontSize: 8, fontFamily: font.bodyBold, color: "#0A0F1D" }}>
                          {th.unread}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              </GlassCard>
            </PressableScale>
          </Reveal>
        ))}

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}
