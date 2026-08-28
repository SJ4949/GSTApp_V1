// Travel Groups, in the Fieldnotes voice.
//
// The pitch page shows this screen as a dense list of capacity rows rather
// than a gallery: a group is a party you're trying to get into, so who's in it
// and how much room is left should read first. The old 80px emoji hero carried
// no information, so the card is now compact — avatar stack, capacity bar,
// dates, one action — and twice as many groups fit on screen.
//
// Nothing here is new: same filters, same join / request / code paths, same
// destinations. Only the presentation changed.

import { ContourBackdrop } from "@/components/ui/ContourBackdrop";
import { FillBar } from "@/components/ui/FillBar";
import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { SkeletonBlock, SkeletonCard, useSkeletonPulse } from "@/components/ui/Skeleton";
import { SectionHead } from "@/components/ui/SectionHead";
import { font, motion, radius, space, useTheme } from "@/theme";
import React, { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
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
  useWindowDimensions,
  View,
} from "react-native";
import {
  useGetGroupsQuery,
  useJoinGroupByCodeMutation,
  useJoinGroupMutation,
} from "../../../../store/apiSlice";
import { useAppSelector } from "../../../../store/hooks";

const FILTER_TABS = ["All", "My Groups", "Open", "Co-ed", "Women Only"];

type GroupStatus = "open" | "member" | "restricted" | "request-sent" | "full" | "pending";

function deriveStatus(group: any, myUserId: string): GroupStatus {
  const myMember = group.members?.find((m: any) => m.userId === myUserId && m.status === "active");
  if (myMember) return "member";
  const pending = group.members?.find((m: any) => m.userId === myUserId && m.status === "pending");
  if (pending) return "request-sent";
  const activeCount = (group.members || []).filter((m: any) => m.status === "active").length;
  if (activeCount >= group.maxMembers) return "full";
  if (group.visibility === "invite" || group.visibility === "private") return "restricted";
  return "open";
}

/** Dates in the compact form the cards use: "Sep 12 – Sep 20". */
function fmtRange(start?: string, end?: string): string {
  const f = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  if (start && end) return `${f(start)} – ${f(end)}`;
  if (start) return f(start);
  return "Dates TBD";
}

export default function GroupsScreen({ onNavigate }: { onNavigate: (s: string, params?: any) => void }) {
  const { t } = useTheme();
  const { width } = useWindowDimensions();
  const [activeFilter, setActiveFilter] = useState(0);
  const user = useAppSelector((state: any) => state.auth.user);
  const myUserId = user?.id ?? "";

  const { data, isLoading, refetch } = useGetGroupsQuery();
  const [joinGroup] = useJoinGroupMutation();
  const [joinByCode] = useJoinGroupByCodeMutation();

  /** The four flag hues, each meaning one thing across the whole screen. */
  const statusChip = (
    status: GroupStatus,
  ): { label: string; bg: string; color: string; icon: IconName } => {
    switch (status) {
      case "member":       return { label: "Your group", bg: t.accentDim, color: t.heading, icon: "check" };
      case "open":         return { label: "Open", bg: t.okDim, color: t.ok, icon: "globe" };
      case "restricted":   return { label: "Invite only", bg: t.skyDim, color: t.sky, icon: "lock" };
      case "request-sent":
      case "pending":      return { label: "Pending", bg: t.warmDim, color: t.warm, icon: "clock" };
      case "full":         return { label: "Full", bg: t.badDim, color: t.bad, icon: "prohibit" };
    }
  };

  const actionButton = (
    status: GroupStatus,
  ): { label: string; icon: IconName; bg: string; color: string; disabled: boolean } => {
    switch (status) {
      case "member":       return { label: "Open Chat", icon: "messages", bg: t.okDim, color: t.ok, disabled: false };
      case "open":         return { label: "Join", icon: "bolt", bg: t.accent, color: t.onAccent, disabled: false };
      case "restricted":   return { label: "Request", icon: "lock", bg: t.skyDim, color: t.sky, disabled: false };
      case "request-sent":
      case "pending":      return { label: "Pending", icon: "clock", bg: t.warmDim, color: t.warm, disabled: true };
      case "full":         return { label: "Full", icon: "prohibit", bg: t.glass, color: t.muted, disabled: true };
    }
  };

  // The backend returns open groups + the ones the user belongs to, so this
  // screen doubles as the discovery hub. Surface the user's own groups first.
  const rawGroups: any[] = [...(data?.data?.items ?? data?.data ?? [])].sort((a: any, b: any) => {
    const aMine = deriveStatus(a, myUserId) === "member" ? 0 : 1;
    const bMine = deriveStatus(b, myUserId) === "member" ? 0 : 1;
    return aMine - bMine;
  });

  const filteredGroups = rawGroups.filter((g: any) => {
    const status = deriveStatus(g, myUserId);
    const tags: string[] = g.tags ?? [];
    if (activeFilter === 0) return true;
    if (activeFilter === 1) return status === "member";
    if (activeFilter === 2) return g.visibility === "open";
    if (activeFilter === 3) return tags.some((x) => x.toLowerCase().includes("co-ed") || x.toLowerCase().includes("couple"));
    if (activeFilter === 4) return tags.some((x) => x.toLowerCase().includes("women"));
    return true;
  });

  /** Counts on the filter pills — how many groups each one would leave you. */
  const filterCount = (i: number): number =>
    rawGroups.filter((g: any) => {
      const status = deriveStatus(g, myUserId);
      const tags: string[] = g.tags ?? [];
      if (i === 0) return true;
      if (i === 1) return status === "member";
      if (i === 2) return g.visibility === "open";
      if (i === 3) return tags.some((x) => x.toLowerCase().includes("co-ed") || x.toLowerCase().includes("couple"));
      if (i === 4) return tags.some((x) => x.toLowerCase().includes("women"));
      return true;
    }).length;

  /**
   * Suggestions for someone with no crew yet. Ranked by how full a group is —
   * the ones people are actually joining — and never repeating a card the
   * current filter is already showing, so this block simply hides itself on
   * the "All" tab where everything is visible anyway.
   */
  const joinedCount = rawGroups.filter((g: any) => deriveStatus(g, myUserId) === "member").length;
  const shownIds = new Set(filteredGroups.map((g: any) => g.id));
  const suggestions =
    joinedCount > 0
      ? []
      : [...rawGroups]
          .filter((g: any) => {
            const s = deriveStatus(g, myUserId);
            return s !== "member" && s !== "full" && !shownIds.has(g.id);
          })
          .sort((a: any, b: any) => {
            const count = (g: any) => (g.members ?? []).filter((m: any) => m.status === "active").length;
            return count(b) - count(a);
          })
          .slice(0, 5);

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // Group ID bottom-sheet state
  const [showIdSheet, setShowIdSheet] = useState(false);
  const [groupCode, setGroupCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [codeLoading, setCodeLoading] = useState(false);
  const slideAnim = useRef(new Animated.Value(300)).current;

  const openIdSheet = () => {
    setGroupCode(""); setCodeError("");
    setShowIdSheet(true);
    Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 65, friction: 11 }).start();
  };

  const closeIdSheet = () => {
    Animated.timing(slideAnim, { toValue: 300, duration: 220, useNativeDriver: true }).start(() => setShowIdSheet(false));
  };

  const handleJoinByCode = async () => {
    const code = groupCode.trim().toUpperCase();
    if (code.length < 6) { setCodeError("Please enter a valid Group Code (e.g. MNL-7X4Q)."); return; }
    setCodeLoading(true);
    try {
      const res = await joinByCode(code).unwrap();
      const joined = res?.data ?? res;
      closeIdSheet();
      refetch();
      setTimeout(() => onNavigate("group-chat", joined?.id ? { groupId: joined.id, groupName: joined?.name } : undefined), 300);
    } catch (err: any) {
      setCodeError(err?.data?.error ?? "No group found with that code. Double-check and try again.");
    } finally {
      setCodeLoading(false);
    }
  };

  const handleJoin = async (g: any) => {
    const status = deriveStatus(g, myUserId);

    if (status === "member") {
      onNavigate("group-chat", { groupId: g.id });
      return;
    }
    if (status === "full") {
      Alert.alert("Group Full", "This group has reached its maximum size.");
      return;
    }
    if (status === "request-sent" || status === "pending") {
      Alert.alert("Request Pending", "Your join request is waiting. You'll be notified once the group decides.");
      return;
    }
    if (status === "restricted") {
      Alert.alert(
        "Invite-Only Group",
        "This group requires an invite from a member. Use the Group Code button to join with a code.",
        [{ text: "OK" }]
      );
      return;
    }

    try {
      await joinGroup(g.id).unwrap();
      refetch();
      onNavigate("group-chat", { groupId: g.id });
    } catch (err: any) {
      Alert.alert("Error", err?.data?.error ?? "Failed to join group. Please try again.");
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.ground }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        // The filter row (index 1) pins to the top — with a long list you can
        // re-filter without scrolling back up.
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
        {/* ── Title + the two ways in ── */}
        <View style={{ paddingHorizontal: space.lg, paddingTop: 14, paddingBottom: 4 }}>
          <Text style={{ fontSize: 23, fontFamily: font.bodyBold, color: t.text, letterSpacing: -0.6 }}>
            Travel Groups
          </Text>
          <Text style={{ fontSize: 11.5, fontFamily: font.bodyMedium, color: t.muted, marginTop: 1 }}>
            Find your travel crew
          </Text>

          <View style={{ flexDirection: "row", gap: 8, marginTop: 13 }}>
            <PressableScale
              onPress={() => onNavigate("create-group")}
              style={{
                flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6,
                backgroundColor: t.accent, borderRadius: radius.md, paddingVertical: 11,
              }}
            >
              <Icon name="add" size={15} color={t.onAccent} weight="bold" />
              <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: t.onAccent }}>
                Create Group
              </Text>
            </PressableScale>
            <PressableScale
              onPress={openIdSheet}
              style={{
                flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6,
                backgroundColor: t.surface, borderRadius: radius.md, paddingVertical: 11,
                borderWidth: 1, borderColor: t.line,
              }}
            >
              <Icon name="lock" size={14} color={t.sky} weight="fill" />
              <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: t.text }}>
                Enter Code
              </Text>
            </PressableScale>
          </View>
        </View>

        {/* ── Filters (sticky) ── */}
        <View style={{ backgroundColor: t.ground, paddingTop: 12, paddingBottom: 10 }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: space.lg, gap: 7 }}
          >
            {FILTER_TABS.map((tab, i) => {
              const on = i === activeFilter;
              const count = filterCount(i);
              return (
                <TouchableOpacity
                  key={tab}
                  activeOpacity={0.8}
                  onPress={() => setActiveFilter(i)}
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
                    {tab}
                  </Text>
                  <Text
                    style={{
                      fontSize: 9.5, fontFamily: font.bodyBold,
                      color: on ? t.heading : t.faint,
                      fontVariant: ["tabular-nums"],
                    }}
                  >
                    {count}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* ── The list ── */}
        {isLoading ? (
          <View style={{ paddingHorizontal: space.lg, gap: 10 }}>
            <GroupSkeleton />
            <GroupSkeleton delay={140} />
            <GroupSkeleton delay={280} />
          </View>
        ) : filteredGroups.length === 0 ? (
          <Reveal>
            <View
              style={{
                marginHorizontal: space.lg, borderRadius: radius.xxl,
                overflow: "hidden", borderWidth: 1, borderColor: t.line,
              }}
            >
              {/* the contour ground rather than an empty white box */}
              <ContourBackdrop width={width - space.lg * 2} height={210} />
              <View style={{ padding: 24, alignItems: "center" }}>
                <View
                  style={{
                    width: 46, height: 46, borderRadius: 23,
                    backgroundColor: "rgba(255,255,255,0.12)",
                    alignItems: "center", justifyContent: "center", marginBottom: 12,
                  }}
                >
                  <Icon name="groups" size={24} color="#FFFFFF" />
                </View>
                <Text style={{ fontSize: 15, fontFamily: font.bodyBold, color: "#FFFFFF" }}>
                  {rawGroups.length === 0
                    ? "No groups yet"
                    : activeFilter === 1
                      ? "You haven't joined a group yet"
                      : "Nothing in this filter"}
                </Text>
                <Text
                  style={{
                    fontSize: 11.5, fontFamily: font.bodyMedium, lineHeight: 17,
                    color: "rgba(255,255,255,0.78)", textAlign: "center", marginTop: 4, marginBottom: 16,
                  }}
                >
                  {rawGroups.length === 0
                    ? "Be the first to start one — pick a route, set the dates, invite your crew."
                    : activeFilter === 1
                      ? "Join one of the groups below, or start your own."
                      : "No groups match this filter. Try another category."}
                </Text>
                <PressableScale
                  onPress={() => onNavigate("create-group")}
                  style={{
                    flexDirection: "row", alignItems: "center", gap: 6,
                    backgroundColor: t.accent, borderRadius: radius.pill,
                    paddingHorizontal: 18, paddingVertical: 10,
                  }}
                >
                  <Icon name="add" size={14} color={t.onAccent} weight="bold" />
                  <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: t.onAccent }}>
                    Create a Group
                  </Text>
                </PressableScale>
              </View>
            </View>
          </Reveal>
        ) : (
          filteredGroups.map((g: any, i: number) => {
            const status = deriveStatus(g, myUserId);
            const chip = statusChip(status);
            const btn = actionButton(status);
            const activeMembers = (g.members || []).filter((m: any) => m.status === "active");
            const activeCount = activeMembers.length;
            const isFull = activeCount >= g.maxMembers;
            const fill = g.maxMembers ? activeCount / g.maxMembers : 0;
            const seatsLeft = Math.max(0, (g.maxMembers ?? 0) - activeCount);

            return (
              <Reveal key={g.id} delay={motion.stagger * Math.min(i, 6) * 0.6}>
                <TouchableOpacity
                  activeOpacity={status === "member" ? 0.85 : 1}
                  onPress={() => (status === "member" ? onNavigate("group-chat", { groupId: g.id }) : undefined)}
                  style={{
                    marginHorizontal: space.lg, marginBottom: 10,
                    backgroundColor: t.surface, borderRadius: radius.xl,
                    borderWidth: 1, borderColor: isFull ? t.badDim : t.line,
                    padding: 12, opacity: isFull ? 0.85 : 1,
                  }}
                >
                  {/* who's in it, what it's called, where it stands */}
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                    <AvatarStack members={activeMembers} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 13, fontFamily: font.bodyBold, color: t.text, letterSpacing: -0.2 }} numberOfLines={1}>
                        {g.name}
                      </Text>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 1 }}>
                        <Icon name="mappin" size={10} color={t.faint} weight="fill" />
                        <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: t.muted }} numberOfLines={1}>
                          {g.destination || "Destination TBD"}
                        </Text>
                      </View>
                    </View>
                    <View
                      style={{
                        flexDirection: "row", alignItems: "center", gap: 4,
                        backgroundColor: chip.bg, borderRadius: radius.pill,
                        paddingHorizontal: 8, paddingVertical: 3.5,
                      }}
                    >
                      <Icon name={chip.icon} size={10} color={chip.color} weight="fill" />
                      <Text style={{ fontSize: 9.5, fontFamily: font.bodyBold, color: chip.color }}>
                        {chip.label}
                      </Text>
                    </View>
                  </View>

                  {/* capacity — the thing you actually decide on */}
                  <FillBar
                    fill={fill}
                    delay={120 + Math.min(i, 6) * 70}
                    color={isFull ? t.bad : status === "restricted" ? t.sky : t.accent}
                    style={{ marginTop: 11 }}
                  />
                  <View style={{ flexDirection: "row", alignItems: "center", marginTop: 5 }}>
                    <Text
                      style={{
                        fontSize: 10, fontFamily: font.bodyMedium,
                        color: isFull ? t.bad : t.muted, fontVariant: ["tabular-nums"],
                      }}
                    >
                      {activeCount} of {g.maxMembers} members
                    </Text>
                    {!isFull && seatsLeft <= 3 && seatsLeft > 0 ? (
                      <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: t.warm, marginLeft: 6 }}>
                        · {seatsLeft} {seatsLeft === 1 ? "seat" : "seats"} left
                      </Text>
                    ) : null}
                  </View>

                  {(g.tags || []).length > 0 && (
                    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 5, marginTop: 9 }}>
                      {(g.tags || []).slice(0, 4).map((tag: string) => (
                        <View
                          key={tag}
                          style={{
                            backgroundColor: t.glass, borderRadius: radius.pill,
                            borderWidth: 1, borderColor: t.lineSoft,
                            paddingHorizontal: 8, paddingVertical: 3,
                          }}
                        >
                          <Text style={{ fontSize: 9.5, fontFamily: font.bodyMedium, color: t.muted }}>
                            {tag}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}

                  <View
                    style={{
                      flexDirection: "row", justifyContent: "space-between", alignItems: "center",
                      marginTop: 11, paddingTop: 10, borderTopWidth: 1, borderTopColor: t.lineSoft,
                    }}
                  >
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                      <Icon name="calendar" size={12} color={t.faint} />
                      <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: t.muted }}>
                        {fmtRange(g.startDate, g.endDate)}
                      </Text>
                    </View>
                    <PressableScale
                      onPress={() => handleJoin(g)}
                      disabled={btn.disabled}
                      style={{
                        flexDirection: "row", alignItems: "center", gap: 5,
                        backgroundColor: btn.bg, borderRadius: radius.pill,
                        paddingHorizontal: 13, paddingVertical: 6.5,
                        opacity: btn.disabled ? 0.65 : 1,
                      }}
                    >
                      <Icon name={btn.icon} size={12} color={btn.color} weight="fill" />
                      <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: btn.color }}>
                        {btn.label}
                      </Text>
                    </PressableScale>
                  </View>
                </TouchableOpacity>
              </Reveal>
            );
          })
        )}

        {/* ── Nothing joined yet: what everyone else is joining ── */}
        {!isLoading && suggestions.length > 0 && (
          <View style={{ marginTop: 4 }}>
            <SectionHead
              icon="fire"
              title="Trending groups"
              sub="Filling up fastest right now"
            />
            {suggestions.map((g: any, i: number) => {
              const status = deriveStatus(g, myUserId);
              const chip = statusChip(status);
              const activeMembers = (g.members || []).filter((m: any) => m.status === "active");
              return (
                <Reveal key={g.id} delay={motion.stagger * i * 0.5}>
                  <PressableScale
                    onPress={() => handleJoin(g)}
                    style={{
                      flexDirection: "row", alignItems: "center", gap: 10,
                      marginHorizontal: space.lg, marginBottom: 9, padding: 11,
                      backgroundColor: t.surface, borderRadius: radius.xl,
                      borderWidth: 1, borderColor: t.line,
                    }}
                  >
                    <AvatarStack members={activeMembers} />
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{ fontSize: 12, fontFamily: font.bodyBold, color: t.text, letterSpacing: -0.15 }}
                        numberOfLines={1}
                      >
                        {g.name}
                      </Text>
                      <Text
                        style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted, marginTop: 1 }}
                        numberOfLines={1}
                      >
                        {activeMembers.length} of {g.maxMembers} · {fmtRange(g.startDate, g.endDate)}
                      </Text>
                    </View>
                    <View
                      style={{
                        backgroundColor: chip.bg, borderRadius: radius.pill,
                        paddingHorizontal: 8, paddingVertical: 3.5,
                      }}
                    >
                      <Text style={{ fontSize: 9.5, fontFamily: font.bodyBold, color: chip.color }}>
                        {chip.label}
                      </Text>
                    </View>
                  </PressableScale>
                </Reveal>
              );
            })}
          </View>
        )}

        {rawGroups.length > 0 && !isLoading && (
          <PressableScale
            onPress={() => onNavigate("group-discovery")}
            style={{
              marginHorizontal: space.lg, marginTop: 4, marginBottom: 16,
              backgroundColor: t.surface, borderWidth: 1, borderColor: t.line,
              borderStyle: "dashed", borderRadius: radius.xl, padding: 14,
              flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7,
            }}
          >
            <Icon name="search" size={15} color={t.heading} />
            <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: t.heading }}>
              Browse all groups
            </Text>
            <Icon name="forward" size={13} color={t.heading} weight="bold" />
          </PressableScale>
        )}

        <View style={{ height: 90 }} />
      </ScrollView>

      {/* Group Code bottom sheet */}
      <Modal visible={showIdSheet} transparent animationType="none" onRequestClose={closeIdSheet}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
          <TouchableWithoutFeedback onPress={closeIdSheet}>
            <View style={{ flex: 1, backgroundColor: "rgba(10,18,14,0.55)" }} />
          </TouchableWithoutFeedback>
          <Animated.View
            style={{
              transform: [{ translateY: slideAnim }],
              backgroundColor: t.surface,
              borderTopLeftRadius: 24, borderTopRightRadius: 24,
              paddingHorizontal: 20, paddingTop: 16,
              paddingBottom: Platform.OS === "ios" ? 36 : 24,
            }}
          >
            <View style={{ width: 40, height: 4, backgroundColor: t.line, borderRadius: 2, alignSelf: "center", marginBottom: 18 }} />
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 5 }}>
              <Icon name="lock" size={17} color={t.sky} weight="fill" />
              <Text style={{ fontSize: 16, fontFamily: font.bodyBold, color: t.text }}>
                Join a private group
              </Text>
            </View>
            <Text style={{ fontSize: 11.5, fontFamily: font.bodyMedium, color: t.muted, marginBottom: 20, lineHeight: 17 }}>
              Get the Group Code from an existing member, then enter it below to join.
            </Text>
            <Text
              style={{
                fontSize: 10, fontFamily: font.bodyBold, letterSpacing: 1.3,
                textTransform: "uppercase", color: t.heading, marginBottom: 8,
              }}
            >
              Group Code
            </Text>
            <TextInput
              value={groupCode}
              onChangeText={(v) => { setGroupCode(v); setCodeError(""); }}
              placeholder="e.g. MNL-7X4Q"
              placeholderTextColor={t.faint}
              autoCapitalize="characters"
              autoCorrect={false}
              style={{
                backgroundColor: t.ground, borderRadius: radius.md,
                paddingHorizontal: 16, paddingVertical: 14,
                fontSize: 20, fontFamily: font.bodyBold, color: t.text, letterSpacing: 3,
                borderWidth: 1.5, borderColor: codeError ? t.bad : t.line, marginBottom: 6,
              }}
            />
            {codeError ? (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 16 }}>
                <Icon name="warning" size={12} color={t.bad} weight="fill" />
                <Text style={{ flex: 1, fontSize: 10.5, fontFamily: font.bodyMedium, color: t.bad }}>
                  {codeError}
                </Text>
              </View>
            ) : (
              <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: t.muted, marginBottom: 16 }}>
                Group Codes are case-insensitive, e.g. MNL-7X4Q
              </Text>
            )}
            <PressableScale
              onPress={handleJoinByCode}
              disabled={codeLoading}
              style={{ backgroundColor: t.accent, borderRadius: radius.lg, paddingVertical: 15, alignItems: "center", marginBottom: 10 }}
            >
              {codeLoading ? (
                <ActivityIndicator color={t.onAccent} />
              ) : (
                <Text style={{ fontSize: 13, fontFamily: font.bodyBold, color: t.onAccent }}>Join Group</Text>
              )}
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

/** Overlapping member initials, with a +N bubble once the stack runs out. */
function AvatarStack({ members }: { members: any[] }) {
  const { t } = useTheme();
  const shown = members.slice(0, 4);
  const extra = members.length - shown.length;

  if (members.length === 0) {
    return (
      <View
        style={{
          width: 30, height: 30, borderRadius: 15,
          backgroundColor: t.glass, borderWidth: 1, borderColor: t.line,
          alignItems: "center", justifyContent: "center",
        }}
      >
        <Icon name="groups" size={14} color={t.faint} />
      </View>
    );
  }

  return (
    <View style={{ flexDirection: "row" }}>
      {shown.map((m: any, i: number) => (
        <View
          key={m.id ?? i}
          style={{
            width: 30, height: 30, borderRadius: 15,
            backgroundColor: t.accentDim,
            borderWidth: 2, borderColor: t.surface,
            alignItems: "center", justifyContent: "center",
            marginLeft: i > 0 ? -11 : 0,
          }}
        >
          <Text style={{ fontSize: 10.5, fontFamily: font.bodyBold, color: t.heading }}>
            {(m.user?.name || "?")[0].toUpperCase()}
          </Text>
        </View>
      ))}
      {extra > 0 && (
        <View
          style={{
            height: 30, minWidth: 30, paddingHorizontal: 4, borderRadius: 15,
            backgroundColor: t.glass, borderWidth: 2, borderColor: t.surface,
            alignItems: "center", justifyContent: "center", marginLeft: -11,
          }}
        >
          <Text style={{ fontSize: 9.5, fontFamily: font.bodyBold, color: t.muted }}>+{extra}</Text>
        </View>
      )}
    </View>
  );
}

/**
 * Loading placeholder shaped like the real card, breathing gently. A spinner
 * says "wait"; this says "three groups are on their way".
 */
function GroupSkeleton({ delay = 0 }: { delay?: number }) {
  const opacity = useSkeletonPulse(delay);
  return (
    <SkeletonCard>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <SkeletonBlock w={30} h={30} round={15} opacity={opacity} />
        <View style={{ flex: 1 }}>
          <SkeletonBlock w="62%" h={11} opacity={opacity} />
          <SkeletonBlock w="40%" h={9} mt={6} opacity={opacity} />
        </View>
        <SkeletonBlock w={58} h={16} opacity={opacity} />
      </View>
      <SkeletonBlock w="100%" h={5} mt={12} opacity={opacity} />
      <SkeletonBlock w="34%" h={9} mt={8} opacity={opacity} />
    </SkeletonCard>
  );
}
