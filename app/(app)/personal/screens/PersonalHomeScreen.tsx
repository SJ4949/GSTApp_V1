import { router } from "expo-router";
import React, { useRef, useState } from "react";
import { Alert, Animated, KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native";
import { useAppSelector } from "@/store/hooks";
import { selectCurrentUser } from "@/store/authSlice";
import { useGetMyBookingsQuery, useGetExploreListingsQuery, useGetNotificationsQuery } from "@/store/apiSlice";
import { P } from "../tokens";

const MEMORIES = [
  { id: "m1", collectionId: "c1", emoji: "🏔️", title: "Ladakh Road Trip", sub: "Jun 2024 · 10 days", badge: "📅 1 year ago", bg: "#1a3a5c" },
  { id: "m2", collectionId: "c2", emoji: "🌅", title: "Goa Weekend", sub: "May 2025 · 3 days", badge: "📅 1 month ago", bg: P.coral },
  { id: "m3", collectionId: "c3", emoji: "🕌", title: "Varanasi Diaries", sub: "Dec 2024 · 4 days", badge: "📅 6 months ago", bg: P.lilac },
];

const LISTING_EMOJIS: Record<string, string> = {
  hotel: "🏨", trek_guide: "🏕️", adventure_activity: "🪂",
  taxi_driver: "🚕", travel_agent: "✈️", gear_apparel: "🎒", ride_rental: "🏍️",
};
const LISTING_BG: Record<string, string> = {
  hotel: "#1a3a5c", trek_guide: P.green, adventure_activity: P.coral,
  taxi_driver: P.amber, travel_agent: P.lilac, gear_apparel: "#1a6b3c", ride_rental: P.teal,
};

function daysUntil(dateStr: string): number {
  return Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000);
}

type TrendingGroupStatus = "auto-joined" | "open" | "mismatch" | "full" | "private";

type TrendingGroup = {
  id: string;
  emoji: string;
  title: string;
  sub: string;
  total: number;
  max: number;
  status: TrendingGroupStatus;
  mismatchNote?: string;
  isPrivate?: boolean;
};

const BASE_TRENDING_GROUPS: TrendingGroup[] = [

  { id: "g1", emoji: "🏔️", title: "Spiti Adventure", sub: "Jun 14–22", total: 6, max: 8, status: "auto-joined" },
  { id: "g2", emoji: "🏖️", title: "Gokarna Girls", sub: "Jul 4–8", total: 4, max: 10, status: "mismatch", mismatchNote: "Women only" },
  { id: "g3", emoji: "🌿", title: "Coorg Weekend", sub: "Jul 12–14", total: 2, max: 6, status: "open" },
  { id: "g4", emoji: "🏕️", title: "Himalayan Trek", sub: "Aug 1–7", total: 8, max: 8, status: "full" },
  { id: "g5", emoji: "🎒", title: "Ladakh Riders", sub: "Sep 5–12", total: 3, max: 6, status: "private", isPrivate: true },
];

const TRENDING_DESTINATIONS = [
  { id: "d1", emoji: "🏔️", title: "Spiti Valley", sub: "Jun–Sep · 12°C", badge: "🔥 #1", badgeBg: P.coral, bg: "#1a6b3c" },
  { id: "d2", emoji: "🏖️", title: "Gokarna", sub: "Oct–Mar · 28°C", badge: "🌊 Beach", badgeBg: P.green, bg: "#1565C0" },
  { id: "d3", emoji: "🏛️", title: "Hampi", sub: "Nov–Feb · 24°C", badge: "🏛️ Heritage", badgeBg: P.amber, bg: "#7B1FA2" },
];

export default function PersonalHomeScreen({ onNavigate }: { onNavigate: (s: string) => void }) {
  const user = useAppSelector(selectCurrentUser);
  const { data: bookingsData } = useGetMyBookingsQuery();
  const { data: exploreData } = useGetExploreListingsQuery({ limit: 6 });
  const { data: notifData } = useGetNotificationsQuery();

  const upcomingTrips = (bookingsData?.data?.items ?? [])
    .filter((b: any) => (b.status === "confirmed" || b.status === "pending") && daysUntil(b.checkIn) > 0)
    .slice(0, 3)
    .map((b: any) => ({
      id: b.id,
      emoji: LISTING_EMOJIS[b.listingType] ?? "✈️",
      name: `${b.listingTitle} · ${new Date(b.checkIn).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}`,
      daysLeft: daysUntil(b.checkIn),
      status: b.paymentStatus === "paid" ? "Confirmed ✓" : "Payment pending ⚠",
    }));

  const recommended = (exploreData?.data?.items ?? []).slice(0, 5).map((l: any) => ({
    id: l.id,
    emoji: LISTING_EMOJIS[l.listingType] ?? "✈️",
    name: l.title,
    sub: `${l.listingType.replace("_", " ")} · ${l.city} · ★${l.formData?.rating ?? "4.5"}`,
    bg: LISTING_BG[l.listingType] ?? "#1a3a5c",
  }));

  const hasUnreadNotif = (notifData?.data?.unreadCount ?? 0) > 0;

  const [trendingGroups, setTrendingGroups] = useState<TrendingGroup[]>(BASE_TRENDING_GROUPS);
  const [joinedBannerId, setJoinedBannerId] = useState<string | null>(null);

  // Private group ID bottom-sheet
  const [showIdSheet, setShowIdSheet] = useState(false);
  const [homeGroupId, setHomeGroupId] = useState("");
  const [homeIdError, setHomeIdError] = useState("");
  const slideAnim = useRef(new Animated.Value(320)).current;

  const openIdSheet = () => {
    setHomeGroupId("");
    setHomeIdError("");
    setShowIdSheet(true);
    Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 65, friction: 11 }).start();
  };

  const closeIdSheet = () => {
    Animated.timing(slideAnim, { toValue: 320, duration: 220, useNativeDriver: true }).start(() => setShowIdSheet(false));
  };

  const handleHomePrivateJoin = () => {
    const trimmed = homeGroupId.trim().toUpperCase();
    if (trimmed.length < 6) {
      setHomeIdError("Please enter a valid Group ID (e.g. MNL-7X4Q).");
      return;
    }
    const knownIds: Record<string, string> = { "MNL-7X4Q": "Summit Seekers", "SPT-9K2M": "Spiti Private Crew" };
    if (!knownIds[trimmed]) {
      setHomeIdError("No group found with that ID. Check with the group creator.");
      return;
    }
    closeIdSheet();
    setTimeout(() => onNavigate("group-chat"), 300);
  };

  const handleGroupJoin = (g: TrendingGroup) => {
    if (g.status === "auto-joined") {
      onNavigate("group-chat");
      return;
    }
    if (g.status === "full") {
      Alert.alert("Group Full", "This group has reached its maximum size. The creator must increase the group size before anyone else can join.");
      return;
    }
    if (g.status === "private") {
      openIdSheet();
      return;
    }
    if (g.status === "mismatch") {
      setTrendingGroups((prev) =>
        prev.map((x) => x.id === g.id ? { ...x, status: "mismatch" as TrendingGroupStatus } : x)
      );
      Alert.alert(
        "Criteria Mismatch",
        `You don't fully match this group's filters${g.mismatchNote ? ` (${g.mismatchNote})` : ""}.\n\nYou can still request to join and the group will vote to accept you.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Request to Join",
            onPress: () => {
              setJoinedBannerId(g.id);
              setTimeout(() => setJoinedBannerId(null), 4000);
            },
          },
        ]
      );
      return;
    }
    // open — criteria match, auto-join
    setTrendingGroups((prev) =>
      prev.map((x) => x.id === g.id ? { ...x, status: "auto-joined" as TrendingGroupStatus, total: x.total + 1 } : x)
    );
    setJoinedBannerId(g.id);
    setTimeout(() => {
      setJoinedBannerId(null);
      onNavigate("group-chat");
    }, 1600);
  };

  const groupBtnProps = (g: TrendingGroup): { label: string; bg: string; color: string; disabled: boolean } => {
    switch (g.status) {
      case "auto-joined": return { label: "💬 Chat", bg: P.greenBg, color: P.green, disabled: false };
      case "open":        return { label: "⚡ Auto-Join", bg: P.lilac, color: "#fff", disabled: false };
      case "mismatch":    return { label: "Request →", bg: P.amber, color: "#fff", disabled: false };
      case "full":        return { label: "🚫 Full", bg: P.cream2, color: P.muted, disabled: true };
      case "private":     return { label: "🔒 Enter ID", bg: P.navy, color: "#fff", disabled: false };
    }
  };

  return (
    <View style={{ flex: 1 }}>
    <ScrollView style={{ flex: 1, backgroundColor: P.cream }} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={{ backgroundColor: P.navy, paddingHorizontal: 18, paddingTop: 36, paddingBottom: 16 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <TouchableOpacity onPress={() => onNavigate("profile")} activeOpacity={0.75}>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)" }}>Good afternoon,</Text>
            <Text style={{ fontFamily: "serif", fontSize: 17, color: "#fff" }}>{user?.name?.split(" ")[0] ?? "Traveller"} 🌏</Text>
          </TouchableOpacity>
          <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
            <TouchableOpacity
              onPress={() => onNavigate("notifications")}
              style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: "rgba(255,255,255,0.1)", alignItems: "center", justifyContent: "center" }}
            >
              <Text style={{ fontSize: 16 }}>🔔</Text>
              {hasUnreadNotif && <View style={{ position: "absolute", top: 4, right: 4, width: 7, height: 7, backgroundColor: P.coral, borderRadius: 4, borderWidth: 1.5, borderColor: P.navy }} />}
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onNavigate("wishlist")}
              style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: "rgba(255,255,255,0.1)", alignItems: "center", justifyContent: "center" }}
            >
              <Text style={{ fontSize: 16 }}>❤️</Text>
            </TouchableOpacity>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => onNavigate("search-discover")}
          style={{ backgroundColor: "rgba(255,255,255,0.1)", borderWidth: 1, borderColor: "rgba(255,255,255,0.2)", borderRadius: 20, paddingVertical: 9, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", gap: 8 }}
        >
          <Text style={{ fontSize: 14 }}>🔍</Text>
          <Text style={{ fontSize: 12, color: "rgba(255,255,255,0.55)" }}>Search destinations, people, businesses…</Text>
        </TouchableOpacity>
      </View>

      {/* Memories */}
      <SectionHead title="✨ Memories" action="View all →" onAction={() => router.push("/(app)/personal/my-photos" as any)} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 10, paddingBottom: 8 }}>
        {MEMORIES.map((m) => (
          <TouchableOpacity
            key={m.id}
            activeOpacity={0.86}
            onPress={() => router.push({ pathname: "/(app)/personal/collection-detail" as any, params: { id: m.collectionId } })}
            style={{ width: 200, height: 110, borderRadius: 16, overflow: "hidden" }}
          >
            <View style={{ flex: 1, backgroundColor: m.bg, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 36 }}>{m.emoji}</Text>
            </View>
            <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 68, backgroundColor: "rgba(0,0,0,0.58)" }} />
            <View style={{ position: "absolute", bottom: 10, left: 10, right: 10 }}>
              <View style={{ backgroundColor: "rgba(255,165,0,0.85)", borderRadius: 20, paddingHorizontal: 7, paddingVertical: 2, alignSelf: "flex-start", marginBottom: 3 }}>
                <Text style={{ fontSize: 8, fontWeight: "700", color: "#fff" }}>{m.badge}</Text>
              </View>
              <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>{m.title}</Text>
              <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.75)" }}>{m.sub}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Upcoming Trips */}
      <View style={{ marginHorizontal: 16, marginBottom: 4, gap: 8 }}>
        {upcomingTrips.map((trip: any) => (
          <TouchableOpacity
            key={trip.id}
            onPress={() => onNavigate("itinerary")}
            style={{ backgroundColor: P.navy, borderRadius: 14, padding: 12, flexDirection: "row", alignItems: "center", gap: 10 }}
          >
            <Text style={{ fontSize: 26 }}>{trip.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", marginBottom: 1 }}>
                Upcoming Trip · <Text style={{ color: P.amber }}>In {trip.daysLeft} days</Text>
              </Text>
              <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>{trip.name}</Text>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)" }}>{trip.status}</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={{ fontFamily: "serif", fontSize: 22, fontWeight: "700", color: P.amber }}>{trip.daysLeft}</Text>
              <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.4)" }}>days left</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Trending Groups */}
      <SectionHead title="🔥 Trending Groups" action="All groups →" onAction={() => onNavigate("group-discovery")} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 10, paddingBottom: 10 }}>
        {trendingGroups.map((group) => {
          const btn = groupBtnProps(group);
          const isFull = group.status === "full";
          return (
            <TouchableOpacity
              key={group.id}
              onPress={() => onNavigate("group-discovery")}
              style={{
                backgroundColor: "#fff", borderWidth: 1.5,
                borderColor: isFull ? "#F5C6C2" : P.border,
                borderRadius: 12, padding: 10, minWidth: 148,
                opacity: isFull ? 0.75 : 1,
              }}
            >
              <Text style={{ fontSize: 22, marginBottom: 4 }}>{group.emoji}</Text>
              <Text style={{ fontSize: 11, fontWeight: "700", color: P.text }} numberOfLines={1}>{group.title}</Text>
              <Text style={{ fontSize: 9, color: P.muted, marginBottom: 2 }}>{group.sub}</Text>
              <Text style={{ fontSize: 9, color: isFull ? P.red : P.muted, fontWeight: isFull ? "600" : "400", marginBottom: 6 }}>
                {group.total} of {group.max} members{isFull ? " · Full" : ""}
              </Text>
              {joinedBannerId === group.id ? (
                <View style={{ backgroundColor: P.greenBg, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3, alignSelf: "flex-start" }}>
                  <Text style={{ fontSize: 9, fontWeight: "600", color: P.green }}>✓ Joined!</Text>
                </View>
              ) : (
                <TouchableOpacity
                  onPress={() => handleGroupJoin(group)}
                  disabled={btn.disabled}
                  style={{
                    backgroundColor: btn.bg, borderRadius: 20,
                    paddingHorizontal: 10, paddingVertical: 4,
                    alignSelf: "flex-start", opacity: btn.disabled ? 0.6 : 1,
                  }}
                >
                  <Text style={{ fontSize: 9, fontWeight: "700", color: btn.color }}>{btn.label}</Text>
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Recommended for you */}
      <SectionHead title="🤝 Recommended for you" action="All →" onAction={() => onNavigate("search-discover")} />
      <Text style={{ fontSize: 9, color: P.muted, paddingHorizontal: 16, marginTop: -6, marginBottom: 6 }}>Top picks for travellers</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 10, paddingBottom: 10 }}>
        {recommended.map((biz: any) => (
          <TouchableOpacity
            key={biz.id}
            onPress={() => onNavigate("business-profile")}
            style={{ width: 140, backgroundColor: "#fff", borderWidth: 1.5, borderColor: P.border, borderRadius: 14, overflow: "hidden" }}
          >
            <View style={{ height: 72, backgroundColor: biz.bg, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 28 }}>{biz.emoji}</Text>
            </View>
            <View style={{ padding: 9 }}>
              <Text style={{ fontSize: 11, fontWeight: "600", color: P.text, marginBottom: 2 }} numberOfLines={1}>{biz.name}</Text>
              <Text style={{ fontSize: 9, color: P.muted, marginBottom: 5 }}>{biz.sub}</Text>
              <Text style={{ fontSize: 9, color: P.coral, fontWeight: "600" }}>💬 Chat →</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Trending Destinations */}
      <SectionHead title="🗺️ Trending Destinations" action="Explore →" onAction={() => onNavigate("search-discover")} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 12, paddingBottom: 8 }}>
        {TRENDING_DESTINATIONS.map((dest) => (
          <TouchableOpacity
            key={dest.id}
            activeOpacity={0.86}
            onPress={() => onNavigate("place-detail")}
            style={{ width: 148, height: 180, borderRadius: 18, overflow: "hidden" }}
          >
            <View style={{ flex: 1, backgroundColor: dest.bg, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 50 }}>{dest.emoji}</Text>
            </View>
            <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 108, backgroundColor: "rgba(0,0,0,0.5)" }} />
            <TouchableOpacity
              style={{ position: "absolute", top: 10, right: 10, width: 26, height: 26, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 13, alignItems: "center", justifyContent: "center" }}
            >
              <Text style={{ fontSize: 13 }}>🤍</Text>
            </TouchableOpacity>
            <View style={{ position: "absolute", bottom: 12, left: 12, right: 12 }}>
              <View style={{ backgroundColor: dest.badgeBg, borderRadius: 20, paddingHorizontal: 7, paddingVertical: 2, alignSelf: "flex-start", marginBottom: 5 }}>
                <Text style={{ fontSize: 8, fontWeight: "700", color: "#fff" }}>{dest.badge}</Text>
              </View>
              <Text style={{ fontFamily: "serif", fontSize: 14, color: "#fff", fontWeight: "600", marginBottom: 2, lineHeight: 18 }}>{dest.title}</Text>
              <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.8)" }}>{dest.sub}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Season Alert */}
      <View style={{ marginHorizontal: 16, marginTop: 4, marginBottom: 100, backgroundColor: P.amberLight, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8, borderLeftWidth: 3, borderLeftColor: P.amber }}>
        <Text style={{ fontSize: 13 }}>🌸</Text>
        <Text style={{ fontSize: 10, color: "#8B6A3A", lineHeight: 15, flex: 1 }}>
          <Text style={{ fontWeight: "700" }}>Season Alert:</Text> Wishlisted Coorg entering bloom season in 3 weeks!{" "}
          <Text style={{ fontWeight: "600", color: P.amber }}>Plan now →</Text>
        </Text>
      </View>
    </ScrollView>

    {/* Private group ID bottom-sheet */}
    <Modal visible={showIdSheet} transparent animationType="none" onRequestClose={closeIdSheet}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <TouchableWithoutFeedback onPress={closeIdSheet}>
          <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)" }} />
        </TouchableWithoutFeedback>
        <Animated.View style={{
          transform: [{ translateY: slideAnim }],
          backgroundColor: "#fff",
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: Platform.OS === "ios" ? 36 : 24,
        }}>
          <View style={{ width: 40, height: 4, backgroundColor: P.border, borderRadius: 2, alignSelf: "center", marginBottom: 18 }} />
          <Text style={{ fontSize: 16, fontWeight: "800", color: P.navy, marginBottom: 4 }}>🔒 Join a Private Group</Text>
          <Text style={{ fontSize: 11, color: P.muted, marginBottom: 20, lineHeight: 17 }}>
            Ask the group creator or an existing member for the Group ID, then enter it below.
          </Text>
          <Text style={{ fontSize: 11, fontWeight: "600", color: P.navy, marginBottom: 8 }}>Group ID</Text>
          <TextInput
            value={homeGroupId}
            onChangeText={(t) => { setHomeGroupId(t); setHomeIdError(""); }}
            placeholder="e.g. MNL-7X4Q"
            placeholderTextColor={P.muted}
            autoCapitalize="characters"
            autoCorrect={false}
            autoFocus
            style={{
              backgroundColor: P.cream2,
              borderRadius: 12,
              paddingHorizontal: 16,
              paddingVertical: 14,
              fontSize: 20,
              fontWeight: "800",
              color: P.navy,
              letterSpacing: 3,
              borderWidth: 1.5,
              borderColor: homeIdError ? P.red : P.border,
              marginBottom: 6,
            }}
          />
          {homeIdError ? (
            <Text style={{ fontSize: 10, color: P.red, marginBottom: 16 }}>⚠ {homeIdError}</Text>
          ) : (
            <Text style={{ fontSize: 10, color: P.muted, marginBottom: 16 }}>
              Group IDs look like MNL-7X4Q — ask the creator or a member.
            </Text>
          )}
          <TouchableOpacity onPress={handleHomePrivateJoin}
            style={{ backgroundColor: P.lilac, borderRadius: 14, paddingVertical: 15, alignItems: "center", marginBottom: 10 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>Join Group</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={closeIdSheet}
            style={{ borderRadius: 14, paddingVertical: 12, alignItems: "center" }}>
            <Text style={{ fontSize: 12, color: P.muted }}>Cancel</Text>
          </TouchableOpacity>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
    </View>
  );
}

function SectionHead({ title, action, onAction }: { title: string; action: string; onAction: () => void }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingBottom: 8, paddingTop: 14 }}>
      <Text style={{ fontSize: 12, fontWeight: "600", color: P.navy }}>{title}</Text>
      <TouchableOpacity onPress={onAction}>
        <Text style={{ fontSize: 11, color: P.coral, fontWeight: "600" }}>{action}</Text>
      </TouchableOpacity>
    </View>
  );
}
