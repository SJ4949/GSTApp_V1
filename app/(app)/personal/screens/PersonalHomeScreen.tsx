import CachedImage from "@/components/CachedImage";
import { FillBar } from "@/components/ui/FillBar";
import { Icon, IconName } from "@/components/ui/Icon";
import { headerCaption, PhotoHeader } from "@/components/ui/PhotoHeader";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHead } from "@/components/ui/SectionHead";
import {
  useGetExploreListingsQuery,
  useGetGroupsQuery,
  useGetMyBookingsQuery,
  useGetNotificationsQuery,
  useGetUserPhotosQuery,
  useJoinGroupByCodeMutation,
  useJoinGroupMutation,
} from "@/store/apiSlice";
import { selectCurrentUser } from "@/store/authSlice";
import { useAppSelector } from "@/store/hooks";
import { font, motion, radius, space, useTheme } from "@/theme";
import { router } from "expo-router";
import React, { useCallback, useRef, useState } from "react";
import {
  Alert,
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

const LISTING_ICON: Record<string, IconName> = {
  hotel: "hotel", trek_guide: "trek_guide", adventure_activity: "adventure_activity",
  taxi_driver: "taxi_driver", travel_agent: "travel_agent", gear_apparel: "gear_apparel",
  ride_rental: "ride_rental",
};
const TYPE_LABEL: Record<string, string> = {
  hotel: "Stay", trek_guide: "Trek", adventure_activity: "Activity",
  taxi_driver: "Taxi", travel_agent: "Package", gear_apparel: "Gear", ride_rental: "Rental",
};

function daysUntil(dateStr: string): number {
  return Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000);
}

function relativeLabel(iso?: string): string {
  if (!iso) return "";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days < 1) return "Today";
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning,";
  if (h < 17) return "Good afternoon,";
  return "Good evening,";
}

// Mirrors the status derivation on the Travel Groups page (GroupsScreen) so the
// home quick-links and the groups tab stay in sync.
type TrendingGroupStatus = "member" | "open" | "restricted" | "request-sent" | "full";

type TrendingGroup = {
  id: string;
  icon: IconName;
  title: string;
  sub: string;
  total: number;
  max: number;
  status: TrendingGroupStatus;
  code?: string;
};

function fmtGroupDates(g: any): string {
  const fmt = (d: string) => new Date(d).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
  if (g?.startDate && g?.endDate) return `${fmt(g.startDate)}–${fmt(g.endDate)}`;
  if (g?.startDate) return fmt(g.startDate);
  return "Dates TBD";
}

function deriveTrendingStatus(g: any, myUserId: string): TrendingGroupStatus {
  const active = (g?.members ?? []).filter((m: any) => m.status === "active");
  const mine = active.find((m: any) => m.userId === myUserId);
  if (mine || g?.creatorId === myUserId) return "member";
  const pending = (g?.members ?? []).find((m: any) => m.userId === myUserId && m.status === "pending");
  if (pending) return "request-sent";
  if (active.length >= (g?.maxMembers ?? 0)) return "full";
  if (g?.visibility === "invite" || g?.visibility === "private") return "restricted";
  return "open";
}

function toTrendingGroup(g: any, myUserId: string): TrendingGroup {
  const active = (g?.members ?? []).filter((m: any) => m.status === "active");
  return {
    id: g?.id,
    icon: "groups",
    title: g?.name ?? "Travel Group",
    sub: fmtGroupDates(g),
    total: active.length,
    max: g?.maxMembers ?? 10,
    status: deriveTrendingStatus(g, myUserId),
    code: g?.code,
  };
}

export default function PersonalHomeScreen({ onNavigate }: { onNavigate: (s: string, params?: any) => void }) {
  const { t } = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const { data: bookingsData, refetch: refetchBookings } = useGetMyBookingsQuery();
  const { data: exploreData, isLoading: loadingExplore, refetch: refetchExplore } =
    useGetExploreListingsQuery({ limit: 10 });
  const { data: notifData, refetch: refetchNotifs } = useGetNotificationsQuery();
  const { data: photosData, refetch: refetchPhotos } = useGetUserPhotosQuery();

  // Memories = the traveller's trip collections, cover from the first photo.
  const userPhotos: any[] = photosData?.data?.photos ?? [];
  const photoTrips: any[] = photosData?.data?.trips ?? [];
  const memories = photoTrips.map((tr: any) => {
    const tripPhotos = userPhotos.filter((p: any) => p.tripId === tr.id);
    return {
      id: tr.id,
      collectionId: tr.id,
      cover: tripPhotos.find((p: any) => p.url)?.url ?? null,
      title: tr.name,
      sub: `${tripPhotos.length} ${tripPhotos.length === 1 ? "photo" : "photos"}`,
      badge: relativeLabel(tr.createdAt),
    };
  });

  const upcomingTrips = (bookingsData?.data?.items ?? [])
    .filter((b: any) => (b.status === "confirmed" || b.status === "pending") && daysUntil(b.checkIn) > 0)
    .slice(0, 3)
    .map((b: any) => ({
      id: b.id,
      icon: LISTING_ICON[b.listingType] ?? ("travel_agent" as IconName),
      name: `${b.listingTitle} · ${new Date(b.checkIn).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}`,
      daysLeft: daysUntil(b.checkIn),
      paid: b.paymentStatus === "paid",
      status: b.paymentStatus === "paid" ? "Confirmed" : "Payment pending",
    }));

  const allListings: any[] = exploreData?.data?.items ?? [];

  const recommended = allListings.slice(0, 5).map((l: any) => ({
    id: l.id,
    icon: LISTING_ICON[l.listingType] ?? ("travel_agent" as IconName),
    cover: (Array.isArray(l.images) && l.images[0]) || null,
    name: l.title,
    city: l.city,
    rating: l.formData?.rating ?? "4.5",
  }));

  const trendingDests = allListings.slice(5, 9).map((l: any) => ({
    id: l.id,
    icon: LISTING_ICON[l.listingType] ?? ("mappin" as IconName),
    cover: (Array.isArray(l.images) && l.images[0]) || null,
    title: l.title,
    sub: `${l.city ?? ""} · ${l.state ?? ""}`.replace(/^·\s*/, "").replace(/\s*·\s*$/, ""),
    badge: TYPE_LABEL[l.listingType] ?? "Place",
    // Altitude is real data on trek listings — show it where it exists.
    altitude: l.formData?.maxAltitude ?? null,
  }));

  const hasUnreadNotif = (notifData?.data?.unreadCount ?? 0) > 0;

  /** The header photo comes from the traveller's own content, not a stock asset. */
  const heroPhoto: string | null =
    memories.find((m: any) => m.cover)?.cover ??
    trendingDests.find((d: any) => d.cover)?.cover ??
    recommended.find((r: any) => r.cover)?.cover ??
    null;
  const nextTrip = upcomingTrips[0];

  // Trending Groups — same source as the Travel Groups page, ranked by size.
  const myUserId = user?.id ?? "";
  const { data: groupsData, refetch: refetchGroups } = useGetGroupsQuery();
  const [joinGroup] = useJoinGroupMutation();
  const [joinByCode] = useJoinGroupByCodeMutation();

  const trendingGroups: TrendingGroup[] = [...(groupsData?.data?.items ?? [])]
    .sort((a: any, b: any) => {
      const ac = (a.members ?? []).filter((m: any) => m.status === "active").length;
      const bc = (b.members ?? []).filter((m: any) => m.status === "active").length;
      return bc - ac;
    })
    .slice(0, 8)
    .map((g: any) => toTrendingGroup(g, myUserId));

  const [joinedBannerId, setJoinedBannerId] = useState<string | null>(null);

  // Scroll position drives the header parallax; native-driver only.
  const scrollY = useRef(new Animated.Value(0)).current;

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.allSettled([
      refetchBookings(),
      refetchExplore(),
      refetchNotifs(),
      refetchPhotos(),
      refetchGroups(),
    ]);
    setRefreshing(false);
  }, [refetchBookings, refetchExplore, refetchNotifs, refetchPhotos, refetchGroups]);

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

  const openGroupChat = (g: TrendingGroup) =>
    onNavigate("group-chat", { groupId: g.id, groupName: g.title });

  const handleHomePrivateJoin = async () => {
    const trimmed = homeGroupId.trim().toUpperCase();
    if (trimmed.length < 6) {
      setHomeIdError("Please enter a valid Group ID (e.g. MNL-7X4Q).");
      return;
    }
    try {
      const res = await joinByCode(trimmed).unwrap();
      const joined = res?.data ?? res;
      closeIdSheet();
      refetchGroups();
      setTimeout(() => {
        if (joined?.id) onNavigate("group-chat", { groupId: joined.id, groupName: joined?.name });
        else onNavigate("group-chat");
      }, 300);
    } catch (err: any) {
      setHomeIdError(err?.data?.error ?? err?.data?.message ?? "No group found with that ID. Check with the group creator.");
    }
  };

  const handleGroupJoin = async (g: TrendingGroup) => {
    if (g.status === "member") { openGroupChat(g); return; }
    if (g.status === "full") {
      Alert.alert("Group Full", "This group has reached its maximum size. The creator must increase the group size before anyone else can join.");
      return;
    }
    if (g.status === "request-sent") {
      Alert.alert("Request Pending", "Your join request is waiting for the group to decide. You'll be notified once it's reviewed.");
      return;
    }
    if (g.status === "restricted") { openIdSheet(); return; }
    // open — join immediately
    try {
      await joinGroup(g.id).unwrap();
      refetchGroups();
      setJoinedBannerId(g.id);
      setTimeout(() => {
        setJoinedBannerId(null);
        openGroupChat(g);
      }, 1400);
    } catch (err: any) {
      Alert.alert("Couldn't join", err?.data?.error ?? err?.data?.message ?? "Please try again.");
    }
  };

  const groupBtnProps = (
    g: TrendingGroup,
  ): { label: string; icon: IconName; bg: string; color: string; disabled: boolean } => {
    switch (g.status) {
      case "member":       return { label: "Chat", icon: "messages", bg: t.okDim, color: t.ok, disabled: false };
      case "open":         return { label: "Auto-Join", icon: "bolt", bg: t.accent, color: t.onAccent, disabled: false };
      case "request-sent": return { label: "Pending", icon: "clock", bg: t.warmDim, color: t.warm, disabled: true };
      case "full":         return { label: "Full", icon: "prohibit", bg: t.glass, color: t.muted, disabled: true };
      case "restricted":   return { label: "Enter ID", icon: "lock", bg: t.skyDim, color: t.sky, disabled: false };
    }
  };

  /** Round translucent button used over the header photograph. */
  const HeaderButton = ({
    icon, onPress, dot,
  }: { icon: IconName; onPress: () => void; dot?: boolean }) => (
    <PressableScale
      onPress={onPress}
      style={{
        width: 34, height: 34, borderRadius: 17,
        backgroundColor: "rgba(255,255,255,0.18)",
        alignItems: "center", justifyContent: "center",
      }}
    >
      <Icon name={icon} size={17} color="#FFFFFF" />
      {dot ? (
        <View
          style={{
            position: "absolute", top: 5, right: 5, width: 8, height: 8,
            borderRadius: 4, backgroundColor: t.accent,
            borderWidth: 1.5, borderColor: "rgba(10,18,14,0.6)",
          }}
        />
      ) : null}
    </PressableScale>
  );

  return (
    <View style={{ flex: 1 }}>
      <Animated.ScrollView
        style={{ flex: 1, backgroundColor: t.ground }}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
          useNativeDriver: true,
        })}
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
        {/* ── Fieldnotes header: the place, not a colour band ── */}
        <PhotoHeader uri={heroPhoto} scrollY={scrollY}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
            <TouchableOpacity onPress={() => onNavigate("profile")} activeOpacity={0.75} style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, fontFamily: font.bodyMedium, color: "rgba(255,255,255,0.82)" }}>
                {greeting()}
              </Text>
              <Text
                style={{
                  fontSize: 22, fontFamily: font.bodyBold, color: "#FFFFFF",
                  letterSpacing: -0.5, marginTop: 1,
                }}
              >
                {user?.name?.split(" ")[0] ?? "Traveller"}
              </Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 5, marginTop: 6 }}>
                <Icon
                  name={nextTrip ? "mappin" : "plan"}
                  size={11}
                  color="rgba(255,255,255,0.82)"
                  weight="fill"
                />
                <Text style={headerCaption}>
                  {nextTrip
                    ? `${nextTrip.daysLeft} ${nextTrip.daysLeft === 1 ? "day" : "days"} to go`
                    : "No trips booked yet"}
                </Text>
              </View>
            </TouchableOpacity>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <HeaderButton icon="notifications" dot={hasUnreadNotif} onPress={() => onNavigate("notifications")} />
              <HeaderButton icon="heart" onPress={() => onNavigate("wishlist")} />
            </View>
          </View>

          <PressableScale
            haptic={false}
            onPress={() => onNavigate("search-discover")}
            style={{
              flexDirection: "row", alignItems: "center", gap: 9,
              backgroundColor: "rgba(255,255,255,0.20)",
              borderWidth: 1, borderColor: "rgba(255,255,255,0.28)",
              borderRadius: radius.pill, paddingVertical: 10, paddingHorizontal: 14,
            }}
          >
            <Icon name="search" size={15} color="#FFFFFF" />
            <Text style={{ fontSize: 12, fontFamily: font.bodyMedium, color: "rgba(255,255,255,0.9)" }}>
              Search destinations, people, businesses…
            </Text>
          </PressableScale>
        </PhotoHeader>

        {/* ── Upcoming trips — countdown first ── */}
        {upcomingTrips.length > 0 && (
          <Reveal>
            <View style={{ marginHorizontal: space.lg, marginTop: space.md, gap: 8 }}>
              {upcomingTrips.map((trip: any) => (
                <PressableScale
                  key={trip.id}
                  onPress={() => onNavigate("itinerary", { id: trip.id })}
                  style={{
                    flexDirection: "row", alignItems: "center", gap: 11,
                    backgroundColor: t.surface, borderRadius: radius.lg,
                    borderWidth: 1, borderColor: t.line, padding: 12,
                  }}
                >
                  <View
                    style={{
                      width: 42, height: 42, borderRadius: radius.md,
                      backgroundColor: t.accentDim, alignItems: "center", justifyContent: "center",
                    }}
                  >
                    <Icon name={trip.icon} size={21} color={t.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 9.5, fontFamily: font.bodyBold, letterSpacing: 1.2, textTransform: "uppercase", color: t.heading }}>
                      Upcoming trip
                    </Text>
                    <Text style={{ fontSize: 13, fontFamily: font.bodyBold, color: t.text, marginTop: 2 }} numberOfLines={1}>
                      {trip.name}
                    </Text>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 }}>
                      <Icon name={trip.paid ? "done" : "clock"} size={11} color={trip.paid ? t.ok : t.warm} weight="fill" />
                      <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: trip.paid ? t.ok : t.warm }}>
                        {trip.status}
                      </Text>
                    </View>
                  </View>
                  <View style={{ alignItems: "center" }}>
                    <Text style={{ fontSize: 24, fontFamily: font.bodyBold, color: t.heading, fontVariant: ["tabular-nums"], letterSpacing: -1 }}>
                      {trip.daysLeft}
                    </Text>
                    <Text style={{ fontSize: 8.5, fontFamily: font.bodyBold, letterSpacing: 0.9, textTransform: "uppercase", color: t.faint }}>
                      days left
                    </Text>
                  </View>
                </PressableScale>
              ))}
            </View>
          </Reveal>
        )}

        {/* ── Memories ── */}
        <Reveal delay={motion.stagger}>
          <SectionHead icon="sparkle" title="Memories" action="View all" onAction={() => router.push("/(app)/personal/my-photos" as any)} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={210}
            decelerationRate="fast"
            contentContainerStyle={{ paddingHorizontal: space.lg, gap: 10, paddingBottom: 8 }}
          >
            {memories.length === 0 && (
              <EmptyRail
                icon="camera"
                title="Add your first memory"
                sub="Photos from your trips land here"
                onPress={() => router.push("/(app)/personal/my-photos" as any)}
              />
            )}
            {memories.map((m: any, i: number) => (
              <Reveal key={m.id} delay={motion.stagger * (1 + i * 0.4)} duration={300}>
                <PressableScale
                  onPress={() => router.push({ pathname: "/(app)/personal/collection-detail" as any, params: { id: m.collectionId } })}
                  style={{ width: 200, height: 116, borderRadius: radius.xl, overflow: "hidden", backgroundColor: t.imagePlaceholder }}
                >
                  <CachedImage
                    uri={m.cover}
                    style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }}
                    fallback={
                      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                        <Icon name="image" size={28} color={t.faint} />
                      </View>
                    }
                  />
                  <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 72, backgroundColor: "rgba(10,18,14,0.62)" }} />
                  {m.badge ? (
                    <View
                      style={{
                        position: "absolute", top: 8, left: 8,
                        backgroundColor: "rgba(10,18,14,0.6)", borderRadius: 6,
                        paddingHorizontal: 7, paddingVertical: 2.5,
                      }}
                    >
                      <Text style={{ fontSize: 8.5, fontFamily: font.bodyBold, color: "#FFFFFF", letterSpacing: 0.4 }}>
                        {m.badge}
                      </Text>
                    </View>
                  ) : null}
                  <View style={{ position: "absolute", bottom: 10, left: 11, right: 11 }}>
                    <Text style={{ fontSize: 13, fontFamily: font.bodyBold, color: "#FFFFFF", letterSpacing: -0.2 }} numberOfLines={1}>
                      {m.title}
                    </Text>
                    <Text style={{ fontSize: 9.5, fontFamily: font.bodyMedium, color: "rgba(255,255,255,0.78)" }}>
                      {m.sub}
                    </Text>
                  </View>
                </PressableScale>
              </Reveal>
            ))}
          </ScrollView>
        </Reveal>

        {/* ── Trending groups ── */}
        <Reveal delay={motion.stagger * 2}>
          <SectionHead icon="fire" title="Trending groups" action="All groups" onAction={() => onNavigate("groups")} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={186}
            decelerationRate="fast"
            contentContainerStyle={{ paddingHorizontal: space.lg, gap: 10, paddingBottom: 10 }}
          >
            {trendingGroups.length === 0 && (
              <PressableScale
                onPress={() => onNavigate("groups")}
                style={{
                  minWidth: 200, borderRadius: radius.lg, padding: 14,
                  backgroundColor: t.surface, borderWidth: 1, borderColor: t.line,
                  alignItems: "center", justifyContent: "center", gap: 5,
                }}
              >
                <Icon name="search" size={20} color={t.accent} />
                <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: t.text }}>No groups yet</Text>
                <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>
                  Tap to find your travel crew
                </Text>
              </PressableScale>
            )}
            {trendingGroups.map((group, i) => {
              const btn = groupBtnProps(group);
              const isFull = group.status === "full";
              const fill = Math.min(1, group.max ? group.total / group.max : 0);
              return (
                <Reveal key={group.id} delay={motion.stagger * (2 + i * 0.4)} duration={300}>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => (group.status === "member" ? openGroupChat(group) : onNavigate("groups"))}
                    style={{
                      width: 176, borderRadius: radius.lg, padding: 11,
                      backgroundColor: t.surface,
                      borderWidth: 1, borderColor: isFull ? t.badDim : t.line,
                      opacity: isFull ? 0.8 : 1,
                    }}
                  >
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 7 }}>
                      <View
                        style={{
                          width: 30, height: 30, borderRadius: 15,
                          backgroundColor: t.accentDim, alignItems: "center", justifyContent: "center",
                        }}
                      >
                        <Icon name="groups" size={16} color={t.accent} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: t.text }} numberOfLines={1}>
                          {group.title}
                        </Text>
                        <Text style={{ fontSize: 9.5, fontFamily: font.bodyMedium, color: t.muted }}>
                          {group.sub}
                        </Text>
                      </View>
                    </View>

                    {/* how full the group is, at a glance */}
                    <FillBar
                      fill={fill}
                      delay={140 + i * 90}
                      style={{ marginBottom: 5 }}
                      // marigold when you can walk in, sky when it needs an ID,
                      // vermilion when it's closed — same as the sample.
                      color={
                        isFull ? t.bad : group.status === "restricted" ? t.sky : t.accent
                      }
                    />
                    <Text style={{ fontSize: 9.5, fontFamily: font.bodyMedium, color: isFull ? t.bad : t.muted, marginBottom: 8 }}>
                      {group.total} of {group.max} members{isFull ? " · Full" : ""}
                    </Text>

                    {joinedBannerId === group.id ? (
                      <View
                        style={{
                          flexDirection: "row", alignItems: "center", gap: 4,
                          backgroundColor: t.okDim, borderRadius: radius.pill,
                          paddingHorizontal: 9, paddingVertical: 4, alignSelf: "flex-start",
                        }}
                      >
                        <Icon name="check" size={11} color={t.ok} weight="bold" />
                        <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: t.ok }}>Joined!</Text>
                      </View>
                    ) : (
                      <TouchableOpacity
                        onPress={() => handleGroupJoin(group)}
                        disabled={btn.disabled}
                        style={{
                          flexDirection: "row", alignItems: "center", gap: 4,
                          backgroundColor: btn.bg, borderRadius: radius.pill,
                          paddingHorizontal: 10, paddingVertical: 5,
                          alignSelf: "flex-start", opacity: btn.disabled ? 0.6 : 1,
                        }}
                      >
                        <Icon name={btn.icon} size={11} color={btn.color} weight="fill" />
                        <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: btn.color }}>
                          {btn.label}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </TouchableOpacity>
                </Reveal>
              );
            })}
          </ScrollView>
        </Reveal>

        {/* ── Recommended ── */}
        <Reveal delay={motion.stagger * 3}>
          <SectionHead icon="handshake" title="Recommended for you" sub="Top picks for travellers" action="All" onAction={() => onNavigate("search-discover")} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={162}
            decelerationRate="fast"
            contentContainerStyle={{ paddingHorizontal: space.lg, gap: 10, paddingBottom: 10 }}
          >
            {recommended.length === 0 && (
              <EmptyRail
                icon="search"
                title={loadingExplore ? "Finding places…" : "Nothing to show yet"}
                sub={loadingExplore ? "One moment" : "Browse stays, treks and rides"}
                onPress={() => onNavigate("search-discover")}
              />
            )}
            {recommended.map((biz: any, i: number) => (
              <Reveal key={biz.id} delay={motion.stagger * (3 + i * 0.4)} duration={300}>
                <PressableScale
                  onPress={() => onNavigate("place-detail", { listingId: biz.id })}
                  style={{
                    width: 152, borderRadius: radius.lg, overflow: "hidden",
                    backgroundColor: t.surface, borderWidth: 1, borderColor: t.line,
                  }}
                >
                  <View style={{ height: 82, backgroundColor: t.imagePlaceholder }}>
                    <CachedImage
                      uri={biz.cover}
                      style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }}
                      fallback={
                        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                          <Icon name={biz.icon} size={26} color={t.faint} />
                        </View>
                      }
                    />
                  </View>
                  <View style={{ padding: 10 }}>
                    <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: t.text }} numberOfLines={1}>
                      {biz.name}
                    </Text>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 }}>
                      <Text style={{ fontSize: 9.5, fontFamily: font.bodyMedium, color: t.muted, flex: 1 }} numberOfLines={1}>
                        {biz.city}
                      </Text>
                      <Icon name="reviews" size={10} color={t.warm} weight="fill" />
                      <Text style={{ fontSize: 9.5, fontFamily: font.bodyBold, color: t.muted, fontVariant: ["tabular-nums"] }}>
                        {biz.rating}
                      </Text>
                    </View>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 7 }}>
                      <Icon name="messages" size={12} color={t.accent} weight="fill" />
                      <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: t.heading }}>Chat</Text>
                    </View>
                  </View>
                </PressableScale>
              </Reveal>
            ))}
          </ScrollView>
        </Reveal>

        {/* ── Trending destinations ── */}
        <Reveal delay={motion.stagger * 4}>
          <SectionHead icon="map" title="Trending destinations" action="Explore" onAction={() => onNavigate("search-discover")} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={168}
            decelerationRate="fast"
            contentContainerStyle={{ paddingHorizontal: space.lg, gap: 12, paddingBottom: 8 }}
          >
            {trendingDests.length === 0 && (
              <EmptyRail
                icon="map"
                title={loadingExplore ? "Loading destinations…" : "No destinations yet"}
                sub={loadingExplore ? "One moment" : "Explore what's open this season"}
                onPress={() => onNavigate("search-discover")}
              />
            )}
            {trendingDests.map((dest: any, i: number) => (
              <Reveal key={dest.id} delay={motion.stagger * (4 + i * 0.4)} duration={300}>
                <PressableScale
                  onPress={() => onNavigate("place-detail", { listingId: dest.id })}
                  style={{ width: 156, height: 188, borderRadius: radius.xl, overflow: "hidden", backgroundColor: t.imagePlaceholder }}
                >
                  <CachedImage
                    uri={dest.cover}
                    style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }}
                    fallback={
                      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                        <Icon name={dest.icon} size={40} color={t.faint} />
                      </View>
                    }
                  />
                  <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 112, backgroundColor: "rgba(10,18,14,0.58)" }} />

                  <View
                    style={{
                      position: "absolute", top: 9, left: 9,
                      flexDirection: "row", alignItems: "center", gap: 4,
                      backgroundColor: "rgba(10,18,14,0.58)", borderRadius: 6,
                      paddingHorizontal: 7, paddingVertical: 3,
                    }}
                  >
                    <Icon name={dest.icon} size={10} color="#FFFFFF" weight="fill" />
                    <Text style={{ fontSize: 8.5, fontFamily: font.bodyBold, color: "#FFFFFF" }}>
                      {dest.badge}
                    </Text>
                  </View>

                  {/* altitude, where the listing actually has one */}
                  {dest.altitude ? (
                    <View
                      style={{
                        position: "absolute", top: 9, right: 9,
                        backgroundColor: "rgba(10,18,14,0.58)", borderRadius: 6,
                        paddingHorizontal: 6, paddingVertical: 3,
                      }}
                    >
                      <Text style={{ fontSize: 8.5, fontFamily: font.bodyBold, color: "#FFFFFF", fontVariant: ["tabular-nums"] }}>
                        {dest.altitude}
                      </Text>
                    </View>
                  ) : null}

                  <View style={{ position: "absolute", bottom: 12, left: 12, right: 12 }}>
                    <Text
                      style={{ fontSize: 14, fontFamily: font.bodyBold, color: "#FFFFFF", lineHeight: 18, letterSpacing: -0.2 }}
                      numberOfLines={2}
                    >
                      {dest.title}
                    </Text>
                    <Text style={{ fontSize: 9.5, fontFamily: font.bodyMedium, color: "rgba(255,255,255,0.8)", marginTop: 2 }}>
                      {dest.sub}
                    </Text>
                  </View>
                </PressableScale>
              </Reveal>
            ))}
          </ScrollView>
        </Reveal>

        {/* ── Season alert ── */}
        <Reveal delay={motion.stagger * 5}>
          <View
            style={{
              marginHorizontal: space.lg, marginTop: space.md, marginBottom: 100,
              backgroundColor: t.surface, borderRadius: radius.lg,
              borderWidth: 1, borderColor: t.line,
              borderLeftWidth: 3, borderLeftColor: t.warm,
              padding: 12, flexDirection: "row", gap: 9, alignItems: "flex-start",
            }}
          >
            <Icon name="flower" size={16} color={t.warm} weight="fill" />
            <Text style={{ flex: 1, fontSize: 11, lineHeight: 16, fontFamily: font.bodyMedium, color: t.muted }}>
              <Text style={{ fontFamily: font.bodyBold, color: t.text }}>Season alert: </Text>
              Wishlisted Coorg entering bloom season in 3 weeks!{" "}
              <Text style={{ fontFamily: font.bodyBold, color: t.heading }}>Plan now</Text>
            </Text>
          </View>
        </Reveal>
      </Animated.ScrollView>

      {/* Private group ID bottom-sheet */}
      <Modal visible={showIdSheet} transparent animationType="none" onRequestClose={closeIdSheet}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
          <TouchableWithoutFeedback onPress={closeIdSheet}>
            <View style={{ flex: 1, backgroundColor: "rgba(10,18,14,0.55)" }} />
          </TouchableWithoutFeedback>
          <Animated.View
            style={{
              transform: [{ translateY: slideAnim }],
              backgroundColor: t.surface,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              paddingHorizontal: 20,
              paddingTop: 16,
              paddingBottom: Platform.OS === "ios" ? 36 : 24,
            }}
          >
            <View style={{ width: 40, height: 4, backgroundColor: t.line, borderRadius: 2, alignSelf: "center", marginBottom: 18 }} />
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 5 }}>
              <Icon name="lock" size={17} color={t.accent} weight="fill" />
              <Text style={{ fontSize: 16, fontFamily: font.bodyBold, color: t.text }}>Join a private group</Text>
            </View>
            <Text style={{ fontSize: 11.5, fontFamily: font.bodyMedium, color: t.muted, marginBottom: 20, lineHeight: 17 }}>
              Ask the group creator or an existing member for the Group ID, then enter it below.
            </Text>
            <Text
              style={{
                fontSize: 10, fontFamily: font.bodyBold, letterSpacing: 1.3,
                textTransform: "uppercase", color: t.heading, marginBottom: 8,
              }}
            >
              Group ID
            </Text>
            <TextInput
              value={homeGroupId}
              onChangeText={(v) => { setHomeGroupId(v); setHomeIdError(""); }}
              placeholder="e.g. MNL-7X4Q"
              placeholderTextColor={t.faint}
              autoCapitalize="characters"
              autoCorrect={false}
              autoFocus
              style={{
                backgroundColor: t.ground,
                borderRadius: radius.md,
                paddingHorizontal: 16,
                paddingVertical: 14,
                fontSize: 20,
                fontFamily: font.bodyBold,
                color: t.text,
                letterSpacing: 3,
                borderWidth: 1.5,
                borderColor: homeIdError ? t.bad : t.line,
                marginBottom: 6,
              }}
            />
            {homeIdError ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 16 }}>
                <Icon name="warning" size={12} color={t.bad} weight="fill" />
                <Text style={{ flex: 1, fontSize: 10.5, fontFamily: font.bodyMedium, color: t.bad }}>
                  {homeIdError}
                </Text>
              </View>
            ) : (
              <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: t.muted, marginBottom: 16 }}>
                Group IDs look like MNL-7X4Q — ask the creator or a member.
              </Text>
            )}
            <PressableScale
              onPress={handleHomePrivateJoin}
              style={{ backgroundColor: t.accent, borderRadius: radius.lg, paddingVertical: 15, alignItems: "center", marginBottom: 10 }}
            >
              <Text style={{ fontSize: 13, fontFamily: font.bodyBold, color: t.onAccent }}>Join Group</Text>
            </PressableScale>
            <TouchableOpacity onPress={closeIdSheet} style={{ borderRadius: radius.lg, paddingVertical: 12, alignItems: "center" }}>
              <Text style={{ fontSize: 12, fontFamily: font.bodySemi, color: t.muted }}>Cancel</Text>
            </TouchableOpacity>
          </Animated.View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

/**
 * Placeholder card for a rail with nothing in it yet — a new account, or a
 * region with no listings. Dashed like the Memories one so an empty rail reads
 * as "add something", never as a broken row.
 */
function EmptyRail({
  icon, title, sub, onPress,
}: { icon: IconName; title: string; sub: string; onPress: () => void }) {
  const { t } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      style={{
        width: 200, height: 116, borderRadius: radius.xl,
        borderWidth: 1, borderColor: t.line, borderStyle: "dashed",
        backgroundColor: t.surface,
        alignItems: "center", justifyContent: "center", gap: 5, paddingHorizontal: 14,
      }}
    >
      <Icon name={icon} size={22} color={t.accent} />
      <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: t.text }}>{title}</Text>
      <Text
        style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted, textAlign: "center" }}
      >
        {sub}
      </Text>
    </PressableScale>
  );
}
