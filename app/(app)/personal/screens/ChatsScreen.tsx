// Chats, in the Fieldnotes voice.
//
// The pitch page doesn't show this screen, so it takes its cues from the ones
// it does: sand ground, a sticky filter row with live counts, and unread state
// carried by a marigold rail down the left edge of the row rather than by a
// tinted background — the tint made read and unread rows fight each other.
//
// Same threads, same filters, same navigation.

import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { SkeletonBlock, SkeletonCard, useSkeletonPulse } from "@/components/ui/Skeleton";
import { useGetChatThreadsQuery, useGetDirectThreadsQuery } from "@/store/apiSlice";
import { font, motion, radius, space, useTheme } from "@/theme";
import React, { useCallback, useState } from "react";
import { RefreshControl, ScrollView, Text, TouchableOpacity, View } from "react-native";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "business", label: "Business" },
  { key: "unread", label: "Unread" },
] as const;

const LISTING_TYPE: Record<string, { label: string; icon: IconName }> = {
  hotel: { label: "Hotel", icon: "hotel" },
  trek_guide: { label: "Trek", icon: "trek_guide" },
  adventure_activity: { label: "Activity", icon: "adventure_activity" },
  taxi_driver: { label: "Cab", icon: "taxi_driver" },
  travel_agent: { label: "Package", icon: "travel_agent" },
  gear_apparel: { label: "Gear", icon: "gear_apparel" },
  ride_rental: { label: "Rental", icon: "ride_rental" },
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

export default function ChatsScreen({ onNavigate }: { onNavigate: (s: string, params?: any) => void }) {
  const { t } = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const { data, isLoading, refetch } = useGetChatThreadsQuery(undefined, { pollingInterval: 30_000 });
  const { data: directData } = useGetDirectThreadsQuery(undefined, { pollingInterval: 30_000 });

  const bookingThreads: any[] = (data?.data ?? []).map((thread: any) => {
    const type = LISTING_TYPE[thread.listingType];
    return {
      kind: "business" as const,
      id: thread.bookingId,
      bookingId: thread.bookingId,
      ts: thread.lastMessageAt,
      initials: initials(thread.otherPartyName),
      name: thread.otherPartyName,
      time: fmtTime(thread.lastMessageAt),
      preview: thread.lastMessage || `${thread.listingTitle} · ${thread.bookingStatus}`,
      typeLabel: type?.label ?? thread.listingType,
      typeIcon: type?.icon ?? ("travel_agent" as IconName),
      bookingStatus: thread.bookingStatus,
      unread: thread.unreadCount,
      category: "business",
      listingId: thread.listingId,
      listingType: thread.listingType,
    };
  });

  const directThreads: any[] = (directData?.data ?? []).map((th: any) => ({
    kind: "direct" as const,
    id: `direct:${th.peerId}`,
    peerId: th.peerId,
    ts: th.lastMessageAt,
    initials: initials(th.peerName || "Traveller"),
    name: th.peerName || "Traveller",
    time: fmtTime(th.lastMessageAt),
    preview: th.lastMessage || "Say hello",
    typeLabel: "Direct",
    typeIcon: "person" as IconName,
    bookingStatus: "",
    unread: th.unreadCount,
    category: "direct",
  }));

  const threads: any[] = [...directThreads, ...bookingThreads].sort((a, b) => {
    const ta = a.ts && !String(a.ts).startsWith("0001") ? new Date(a.ts).getTime() : 0;
    const tb = b.ts && !String(b.ts).startsWith("0001") ? new Date(b.ts).getTime() : 0;
    return tb - ta;
  });

  const matches = (thread: any, tab: number) =>
    tab === 0 || (tab === 1 ? thread.category === "business" : thread.unread > 0);

  const filteredThreads = threads.filter((thread) => matches(thread, activeTab));

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  function threadNav(thread: any) {
    if (thread.kind === "direct") {
      onNavigate("p2p-chat", { userId: thread.peerId, name: thread.name });
      return;
    }
    onNavigate("booking-chat", {
      bookingId: thread.bookingId,
      listingName: thread.name,
      listingId: thread.listingId ?? "",
      listingType: thread.listingType ?? "",
    });
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.ground }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[1]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={t.accent}
            colors={[t.accent]}
            progressBackgroundColor={t.surface}
          />
        }
      >
        {/* ── Title + search ── */}
        <View style={{ paddingHorizontal: space.lg, paddingTop: 14, paddingBottom: 4 }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 23, fontFamily: font.bodyBold, color: t.text, letterSpacing: -0.6 }}>
                Chats
              </Text>
              <Text style={{ fontSize: 11.5, fontFamily: font.bodyMedium, color: t.muted, marginTop: 1 }}>
                Your bookings and the people behind them
              </Text>
            </View>
            <PressableScale
              onPress={() => onNavigate("search-discover")}
              style={{
                width: 36, height: 36, borderRadius: 18,
                backgroundColor: t.accent, alignItems: "center", justifyContent: "center",
              }}
            >
              <Icon name="add" size={18} color={t.onAccent} weight="bold" />
            </PressableScale>
          </View>

          <View
            style={{
              flexDirection: "row", alignItems: "center", gap: 9, marginTop: 13,
              backgroundColor: t.surface, borderRadius: radius.pill,
              borderWidth: 1, borderColor: t.line,
              paddingHorizontal: 14, paddingVertical: 10,
            }}
          >
            <Icon name="search" size={15} color={t.faint} />
            <Text style={{ fontSize: 12, fontFamily: font.bodyMedium, color: t.faint }}>
              Search conversations…
            </Text>
          </View>
        </View>

        {/* ── Filters (sticky) ── */}
        <View style={{ backgroundColor: t.ground, paddingTop: 12, paddingBottom: 10 }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: space.lg, gap: 7 }}
          >
            {FILTERS.map((filter, i) => {
              const on = i === activeTab;
              const count = threads.filter((thread) => matches(thread, i)).length;
              return (
                <TouchableOpacity
                  key={filter.key}
                  activeOpacity={0.8}
                  onPress={() => setActiveTab(i)}
                  style={{
                    flexDirection: "row", alignItems: "center", gap: 5,
                    paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill,
                    backgroundColor: on ? t.accentDim : t.surface,
                    borderWidth: 1, borderColor: on ? t.accent : t.line,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontFamily: on ? font.bodyBold : font.bodySemi,
                      color: on ? t.heading : t.muted,
                    }}
                  >
                    {filter.label}
                  </Text>
                  <Text
                    style={{
                      fontSize: 9.5, fontFamily: font.bodyBold,
                      color: on ? t.heading : t.faint, fontVariant: ["tabular-nums"],
                    }}
                  >
                    {count}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* ── Threads ── */}
        {isLoading ? (
          <View style={{ paddingHorizontal: space.lg, gap: 10 }}>
            <ThreadSkeleton />
            <ThreadSkeleton delay={120} />
            <ThreadSkeleton delay={240} />
            <ThreadSkeleton delay={360} />
          </View>
        ) : filteredThreads.length === 0 ? (
          <Reveal>
            <View
              style={{
                marginHorizontal: space.lg, paddingVertical: 34, paddingHorizontal: 24,
                borderRadius: radius.xxl, backgroundColor: t.surface,
                borderWidth: 1, borderColor: t.line, borderStyle: "dashed",
                alignItems: "center",
              }}
            >
              <View
                style={{
                  width: 46, height: 46, borderRadius: 23, backgroundColor: t.accentDim,
                  alignItems: "center", justifyContent: "center", marginBottom: 12,
                }}
              >
                <Icon name="chats" size={23} color={t.accent} />
              </View>
              <Text style={{ fontSize: 14, fontFamily: font.bodyBold, color: t.text }}>
                {activeTab === 2 ? "Nothing unread" : "No conversations yet"}
              </Text>
              <Text
                style={{
                  fontSize: 11.5, fontFamily: font.bodyMedium, color: t.muted,
                  textAlign: "center", lineHeight: 17, marginTop: 4,
                }}
              >
                {activeTab === 2
                  ? "You're all caught up."
                  : "Message a host or guide and the thread will appear here."}
              </Text>
            </View>
          </Reveal>
        ) : (
          filteredThreads.map((thread, i) => {
            const unread = thread.unread > 0;
            return (
              <Reveal key={thread.id} delay={motion.stagger * Math.min(i, 8) * 0.45}>
                <PressableScale
                  onPress={() => threadNav(thread)}
                  haptic={false}
                  style={{
                    flexDirection: "row", alignItems: "center", gap: 11,
                    marginHorizontal: space.lg, marginBottom: 8, padding: 11,
                    backgroundColor: t.surface, borderRadius: radius.xl,
                    borderWidth: 1, borderColor: unread ? t.accent : t.line,
                    // unread reads as a marigold rail, not a wash of colour
                    borderLeftWidth: unread ? 3 : 1,
                  }}
                >
                  <View>
                    <View
                      style={{
                        width: 42, height: 42, borderRadius: 21,
                        backgroundColor: t.accentDim,
                        alignItems: "center", justifyContent: "center",
                      }}
                    >
                      <Text style={{ fontSize: 13.5, fontFamily: font.bodyBold, color: t.heading }}>
                        {thread.initials}
                      </Text>
                    </View>
                    <View
                      style={{
                        position: "absolute", bottom: -2, right: -3,
                        width: 18, height: 18, borderRadius: 9,
                        backgroundColor: t.surface, borderWidth: 1.5, borderColor: t.line,
                        alignItems: "center", justifyContent: "center",
                      }}
                    >
                      <Icon name={thread.typeIcon} size={9} color={t.muted} weight="fill" />
                    </View>
                  </View>

                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                      <Text
                        style={{
                          flex: 1, fontSize: 12.5,
                          fontFamily: unread ? font.bodyBold : font.bodySemi,
                          color: t.text, letterSpacing: -0.15,
                        }}
                        numberOfLines={1}
                      >
                        {thread.name}
                      </Text>
                      <Text style={{ fontSize: 9.5, fontFamily: font.bodyMedium, color: unread ? t.heading : t.faint }}>
                        {thread.time}
                      </Text>
                    </View>

                    <Text
                      style={{
                        fontSize: 11, marginTop: 2,
                        fontFamily: unread ? font.bodySemi : font.bodyMedium,
                        color: unread ? t.text : t.muted,
                      }}
                      numberOfLines={1}
                    >
                      {thread.preview}
                    </Text>

                    <View style={{ flexDirection: "row", alignItems: "center", gap: 5, marginTop: 6 }}>
                      <View
                        style={{
                          flexDirection: "row", alignItems: "center", gap: 4,
                          backgroundColor: t.glass, borderRadius: radius.pill,
                          borderWidth: 1, borderColor: t.lineSoft,
                          paddingHorizontal: 7, paddingVertical: 2.5,
                        }}
                      >
                        <Icon name={thread.typeIcon} size={9} color={t.muted} weight="fill" />
                        <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.muted }}>
                          {thread.typeLabel}
                        </Text>
                      </View>
                      {thread.bookingStatus ? (
                        <View
                          style={{
                            flexDirection: "row", alignItems: "center", gap: 3,
                            backgroundColor: t.okDim, borderRadius: radius.pill,
                            paddingHorizontal: 7, paddingVertical: 2.5,
                          }}
                        >
                          <Icon name="check" size={9} color={t.ok} weight="bold" />
                          <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.ok }}>
                            {thread.bookingStatus}
                          </Text>
                        </View>
                      ) : null}
                      {unread ? (
                        <View
                          style={{
                            marginLeft: "auto", minWidth: 18, height: 18, borderRadius: 9,
                            backgroundColor: t.accent, paddingHorizontal: 5,
                            alignItems: "center", justifyContent: "center",
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 9.5, fontFamily: font.bodyBold,
                              color: t.onAccent, fontVariant: ["tabular-nums"],
                            }}
                          >
                            {thread.unread}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                </PressableScale>
              </Reveal>
            );
          })
        )}

        <View style={{ height: 90 }} />
      </ScrollView>
    </View>
  );
}

function ThreadSkeleton({ delay = 0 }: { delay?: number }) {
  const opacity = useSkeletonPulse(delay);
  return (
    <SkeletonCard>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 11 }}>
        <SkeletonBlock w={42} h={42} round={21} opacity={opacity} />
        <View style={{ flex: 1 }}>
          <SkeletonBlock w="54%" h={11} opacity={opacity} />
          <SkeletonBlock w="82%" h={9} mt={7} opacity={opacity} />
          <SkeletonBlock w="30%" h={9} mt={7} opacity={opacity} />
        </View>
      </View>
    </SkeletonCard>
  );
}
