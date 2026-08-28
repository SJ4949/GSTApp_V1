import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useMemo, useRef, useState } from "react";
import { Alert, Animated, KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useGetGroupsQuery, useJoinGroupByCodeMutation, useJoinGroupMutation } from "@/store/apiSlice";
import { useAppSelector } from "@/store/hooks";
import { selectCurrentUser } from "@/store/authSlice";
import { useFieldColors } from "./tokens";
import { Icon, IconName } from "@/components/ui/Icon";

const FILTER_TABS = ["Best match", "Co-ed", "Women Only", "Open", "Private"];

type GroupStatus = "your-group" | "auto-joined" | "open" | "request-sent" | "private";

type Group = {
  id: string;
  name: string;
  icon: IconName;
  heroBg: string;
  dest: string;
  dates: string;
  tags: { label: string; bg: string; color: string }[];
  members: { initials: string; bg: string; color: string }[];
  total: number;
  max: number;
  status: GroupStatus;
  footer: string;
  matchNote?: string;
  mismatchNote?: string;
  mismatch?: boolean;
};


const initialsOf = (name?: string) =>
  (name ?? "?").trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "?";

const fmtGroupDates = (g: any): string => {
  const fmt = (d: string) => new Date(d).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
  if (g?.startDate && g?.endDate) return `${fmt(g.startDate)}–${fmt(g.endDate)}`;
  if (g?.startDate) return fmt(g.startDate);
  return "Dates TBD";
};

// Maps a backend group + the current user's membership into the display shape.


export default function GroupDiscoveryScreen() {
  const C = useFieldColors();

  // Colour-bearing constants live in the component so they follow the
  // active theme (they were module-level literals before).
  const TAG_PALETTE = [
    { bg: C.lilacBg, color: C.lilac },
    { bg: C.blueBg, color: C.blue },
    { bg: C.amberMid, color: C.amberDark },
    { bg: C.greenBg, color: C.green },
    { bg: C.coralBg, color: C.coral },
  ];
  const MEMBER_PALETTE = [
    { bg: C.coralBg, color: C.coral },
    { bg: C.lilacBg, color: C.lilac },
    { bg: C.greenBg, color: C.green },
    { bg: C.amberMid, color: C.amberDark },
    { bg: C.blueBg, color: C.blue },
  ];
  const mapGroup = (g: any, myUserId: string): Group => {
    const members = Array.isArray(g?.members) ? g.members : [];
    const active = members.filter((m: any) => m.status === "active");
    const mine = members.find((m: any) => m.userId === myUserId);
    const visibility = g?.visibility ?? "open";

    let status: GroupStatus;
    if (g?.creatorId === myUserId) status = "your-group";
    else if (mine?.status === "active") status = "auto-joined";
    else if (mine?.status === "pending") status = "request-sent";
    else if (visibility === "private" || visibility === "invite") status = "private";
    else status = "open";

    const rawTags: string[] = Array.isArray(g?.tags) ? g.tags.filter(Boolean) : [];
    const tags: Group["tags"] = rawTags.slice(0, 4).map((label, i) => {
      const pal = TAG_PALETTE[i % TAG_PALETTE.length];
      return { label, bg: pal.bg, color: pal.color };
    });
    tags.push({ label: `Max ${g?.maxMembers ?? 10}`, bg: C.cream2, color: C.muted });

    return {
      id: g?.id,
      name: g?.name ?? "Travel Group",
      icon: "groups" as IconName,
      heroBg: g?.coverColor || "#1a3a5c",
      dest: `${g?.destination ?? "India"} · ${fmtGroupDates(g)}`,
      dates: fmtGroupDates(g),
      tags,
      members: active.slice(0, 5).map((m: any, i: number) => ({
        initials: initialsOf(m.user?.name ?? m.name),
        ...MEMBER_PALETTE[i % MEMBER_PALETTE.length],
      })),
      total: active.length,
      max: g?.maxMembers ?? 10,
      status,
      footer: g?.description ?? (visibility === "open" ? "Open group" : "Invite only"),
      matchNote: status === "your-group" ? "You created this group." : status === "auto-joined" ? "✓ You're a member of this group." : undefined,
    };
  };

  const [activeFilter, setActiveFilter] = useState(0);
  const [joinedBanner, setJoinedBanner] = useState<{ name: string; type: "joined" | "requested" } | null>(null);

  const me = useAppSelector(selectCurrentUser);
  const myUserId = me?.id ?? "";
  const { data: groupsData, refetch } = useGetGroupsQuery();
  const [joinGroup] = useJoinGroupMutation();

  const groups: Group[] = useMemo(
    () => (groupsData?.data?.items ?? []).map((g: any) => mapGroup(g, myUserId)),
    [groupsData, myUserId],
  );

  // Filter groups based on active filter tab
  const filteredGroups = groups.filter((g) => {
    if (activeFilter === 0) return true;                                                     // Best match
    if (activeFilter === 1) return g.tags.some(t => t.label.toLowerCase().includes("co-ed")); // Co-ed
    if (activeFilter === 2) return g.tags.some(t => t.label.toLowerCase().includes("women")); // Women Only
    if (activeFilter === 3) return g.status === "open" || g.status === "auto-joined" || g.status === "your-group"; // Open
    if (activeFilter === 4) return g.status === "private";                                   // Private
    return true;
  });

  // Bottom-sheet for private group ID entry
  const [showIdSheet, setShowIdSheet] = useState(false);
  const [groupId, setGroupId] = useState("");
  const [idError, setIdError] = useState("");
  const slideAnim = useRef(new Animated.Value(320)).current;

  const openIdSheet = () => {
    setGroupId("");
    setIdError("");
    setShowIdSheet(true);
    Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 65, friction: 11 }).start();
  };

  const closeIdSheet = () => {
    Animated.timing(slideAnim, { toValue: 320, duration: 220, useNativeDriver: true }).start(() => setShowIdSheet(false));
  };

  const heroBgColor = (g: Group) => {
    if (g.heroBg?.startsWith("linear-gradient")) return "#1a3a5c";
    return g.heroBg || "#1a3a5c";
  };

  const isFull = (g: Group) => g.total >= g.max;

  const statusBadge = (g: Group) => {
    const full = isFull(g);
    if (full && g.status !== "your-group" && g.status !== "auto-joined") {
      return { bg: C.redBg, color: C.red, label: "Group Full", icon: "prohibit" as IconName };
    }
    switch (g.status) {
      case "your-group":    return { bg: C.coralBg, color: C.coral, label: "✓ Your Group" };
      case "auto-joined":   return { bg: C.greenBg, color: C.green, label: "✓ Auto-joined" };
      case "request-sent":  return { bg: C.amberMid, color: C.amberDark, label: "Request Pending", icon: "clock" as IconName };
      case "open":
        if (g.mismatch) return { bg: C.amberMid, color: C.amberDark, label: "Criteria Mismatch", icon: "warning" as IconName };
        return { bg: "rgba(255,255,255,0.25)", color: "#fff", label: "Open · Auto-join" };
      case "private":       return { bg: C.skyBg, color: C.sky, label: "Private", icon: "lock" as IconName };
    }
  };

  const joinBtn = (g: Group) => {
    const full = isFull(g);

    if (full && g.status !== "your-group" && g.status !== "auto-joined") {
      return {
        bg: C.cream2, color: C.muted, label: "Group Full", icon: "prohibit" as IconName, disabled: true,
        action: () => Alert.alert("Group Full", "This group has reached its maximum size. The group creator must increase the limit before anyone else can join."),
      };
    }

    switch (g.status) {
      case "your-group":
        return { bg: C.coralBg, color: C.coral, label: "Open Chat", icon: "messages" as IconName, disabled: false, action: () => openChat(g) };

      case "auto-joined":
        return { bg: C.greenBg, color: C.green, label: "✓ Open Chat", disabled: false, action: () => openChat(g) };

      case "open": {
        return {
          bg: C.coral, color: "#fff", label: "Auto-Join", icon: "bolt" as IconName, disabled: false,
          action: () => doJoin(g),
        };
      }

      case "request-sent":
        return {
          bg: C.amberMid, color: C.amberDark, label: "Request Pending", icon: "clock" as IconName, disabled: true,
          action: () => Alert.alert("Request Pending", "Your join request is waiting for the group to vote. You'll be notified once a decision is made."),
        };

      case "private":
        return {
          bg: C.cream2, color: C.muted, label: "Enter Group ID →", disabled: false,
          action: () => openIdSheet(),
        };
    }
  };

  const [joinByCode] = useJoinGroupByCodeMutation();

  const openChat = (g: Group) => {
    router.push({
      pathname: "/(app)/personal/group-chat" as any,
      params: { groupId: g.id, groupName: g.name },
    });
  };

  const doJoin = async (g: Group) => {
    try {
      await joinGroup(g.id).unwrap();
      refetch();
      setJoinedBanner({ name: g.name, type: "joined" });
      setTimeout(() => {
        setJoinedBanner(null);
        openChat(g);
      }, 1400);
    } catch (err: any) {
      Alert.alert("Couldn't join", err?.data?.error ?? err?.data?.message ?? "Please try again.");
    }
  };

  const handlePrivateJoin = async () => {
    const trimmedId = groupId.trim().toUpperCase();
    if (trimmedId.length < 6) {
      setIdError("Please enter a valid Group ID (e.g. MNL-7X4Q).");
      return;
    }
    try {
      const res = await joinByCode(trimmedId).unwrap();
      const joined = res?.data ?? res;
      closeIdSheet();
      refetch();
      const name = joined?.name ?? "the group";
      setJoinedBanner({ name, type: "joined" });
      setTimeout(() => {
        setJoinedBanner(null);
        if (joined?.id) {
          router.push({ pathname: "/(app)/personal/group-chat" as any, params: { groupId: joined.id, groupName: name } });
        } else {
          router.push("/(app)/personal/group-chat" as any);
        }
      }, 1400);
    } catch (err: any) {
      setIdError(err?.data?.error ?? err?.data?.message ?? "No group found with that ID. Check with the group creator.");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.lilac }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={C.lilac} />

      {/* Header */}
      <View style={{ backgroundColor: C.lilac, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 14 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Icon name="back" size={17} color="#FFFFFF" weight="bold" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 15, fontWeight: "700", color: "#fff" }}>Find a Group</Text>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.65)" }}>Matching your Manali trip · Jun 14–20</Text>
          </View>
        </View>
      </View>

      {/* Filter tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={{ backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: C.border, maxHeight: 38 }}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 7, paddingVertical: 6, alignItems: "center" }}>
        {FILTER_TABS.map((tab, i) => (
          <TouchableOpacity key={tab} onPress={() => setActiveFilter(i)}
            style={{ paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, borderWidth: 1,
              borderColor: i === activeFilter ? C.coral : C.border,
              backgroundColor: i === activeFilter ? C.coral : "#fff" }}>
            <Text style={{ fontSize: 10, fontWeight: i === activeFilter ? "700" : "400",
              color: i === activeFilter ? "#fff" : C.muted }}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

          {/* Join result banner */}
          {joinedBanner && (
            <View style={{ marginHorizontal: 14, marginTop: 10, marginBottom: 6,
              backgroundColor: joinedBanner.type === "joined" ? C.greenBg : C.amberMid,
              borderRadius: 10, padding: 10, flexDirection: "row", gap: 8 }}>
              <Icon name={joinedBanner.type === "joined" ? "done" : "clock"} size={15} color={C.green} weight="fill" />
              <View style={{ flex: 1 }}>
                {joinedBanner.type === "joined" ? (
                  <>
                    <Text style={{ fontSize: 10, fontWeight: "700", color: C.green }}>
                      You joined {joinedBanner.name}!
                    </Text>
                    <Text style={{ fontSize: 10, color: C.green, lineHeight: 15, marginTop: 2 }}>
                      All existing members have been notified. Opening chat…
                    </Text>
                  </>
                ) : (
                  <>
                    <Text style={{ fontSize: 10, fontWeight: "700", color: C.amberDark }}>
                      Join request sent to {joinedBanner.name}
                    </Text>
                    <Text style={{ fontSize: 10, color: C.amberDark, lineHeight: 15, marginTop: 2 }}>
                      You&apos;ll be notified once the group votes to accept you.
                    </Text>
                  </>
                )}
              </View>
            </View>
          )}

          {/* Auto-added notice */}
          <View style={{ marginHorizontal: 14, marginTop: joinedBanner ? 4 : 10, marginBottom: 6,
            backgroundColor: C.greenBg, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8 }}>
            <Icon name="bolt" size={14} color={C.coral} weight="fill" />
            <Text style={{ fontSize: 10, color: C.green, lineHeight: 15, flex: 1 }}>
              <Text style={{ fontWeight: "700" }}>You were auto-added!</Text> Spiti Adventure Crew matches your profile (Co-ed · 25–35 · Mountains · Jun) — you&apos;ve been added automatically.
            </Text>
          </View>

          {/* Join criteria legend */}
          <View style={{ marginHorizontal: 14, marginBottom: 8, flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.lilac }} />
              <Text style={{ fontSize: 9, color: C.muted }}>Auto-join (criteria match)</Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.amber }} />
              <Text style={{ fontSize: 9, color: C.muted }}>Request to join (mismatch)</Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.red }} />
              <Text style={{ fontSize: 9, color: C.muted }}>Group full</Text>
            </View>
          </View>


          {filteredGroups.length === 0 ? (
            <View style={{ alignItems: "center", paddingTop: 48, paddingBottom: 32, paddingHorizontal: 24 }}>
              <Icon name="search" size={30} color={C.muted} />
              <Text style={{ fontSize: 14, fontWeight: "700", color: C.navy, marginBottom: 4 }}>No groups found</Text>
              <Text style={{ fontSize: 11, color: C.muted, textAlign: "center" }}>No groups match this filter.</Text>
            </View>
          ) : filteredGroups.map((g) => {
            const badge = statusBadge(g);
            const btn = joinBtn(g);
            const bgColor = heroBgColor(g);
            const full = isFull(g) && g.status !== "your-group" && g.status !== "auto-joined";

            return (
              <View key={g.id} style={{ marginHorizontal: 14, marginBottom: 12, backgroundColor: "#fff",
                borderWidth: 1.5, borderColor: full ? "#F5C6C2" : C.border,
                borderRadius: 16, overflow: "hidden", opacity: full ? 0.8 : 1 }}>

                {/* Hero */}
                <View style={{ height: 80, backgroundColor: bgColor, justifyContent: "flex-end", padding: 10 }}>
                  <Icon name={g.icon} size={30} color="#FFFFFF" />
                  <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 50,
                    backgroundColor: "rgba(0,0,0,0.4)" }} />
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", zIndex: 2 }}>
                    <View>
                      <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>{g.name}</Text>
                      <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.8)" }}>{g.dest}</Text>
                    </View>
                    <View
                      style={{
                        flexDirection: "row", alignItems: "center", gap: 4,
                        backgroundColor: badge.bg, borderRadius: 20,
                        paddingHorizontal: 8, paddingVertical: 3.5,
                      }}
                    >
                      {(badge as any).icon ? (
                        <Icon name={(badge as any).icon} size={9} color={badge.color} weight="fill" />
                      ) : null}
                      <Text style={{ fontSize: 8.5, fontWeight: "700", color: badge.color }}>{badge.label}</Text>
                    </View>
                  </View>
                </View>

                {/* Body */}
                <View style={{ padding: 10 }}>
                  {/* Tags */}
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
                    <View style={{ flexDirection: "row", gap: 5 }}>
                      {g.tags.map((t) => (
                        <View key={t.label} style={{ backgroundColor: t.bg, borderRadius: 20, paddingHorizontal: 7, paddingVertical: 3 }}>
                          <Text style={{ fontSize: 9, color: t.color, fontWeight: "500" }}>{t.label}</Text>
                        </View>
                      ))}
                    </View>
                  </ScrollView>

                  {/* Members row */}
                  <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
                    {g.members.slice(0, 5).map((m, i) => (
                      <View key={i} style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: m.bg,
                        alignItems: "center", justifyContent: "center", marginRight: -6, borderWidth: 2, borderColor: "#fff",
                        zIndex: g.members.length - i }}>
                        <Text style={{ fontSize: 8, fontWeight: "700", color: m.color }}>{m.initials}</Text>
                      </View>
                    ))}
                    <Text style={{ fontSize: 9, color: full ? C.red : C.muted, marginLeft: g.members.length > 0 ? 14 : 0, fontWeight: full ? "600" : "400" }}>
                      {g.total} of {g.max} members
                      {g.status === "auto-joined" || g.status === "your-group" ? " · You ✓" : full ? " · Full" : ""}
                    </Text>
                  </View>

                  {/* Footer row */}
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <Text style={{ fontSize: 9, color: C.muted }}>{g.footer}</Text>
                    <TouchableOpacity onPress={btn.action} disabled={btn.disabled}
                      style={{ backgroundColor: btn.bg, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6,
                        flexDirection: "row", alignItems: "center", gap: 5,
                        opacity: btn.disabled ? 0.65 : 1 }}>
                      {(btn as any).icon ? (
                        <Icon name={(btn as any).icon} size={11} color={btn.color} weight="fill" />
                      ) : null}
                      <Text style={{ fontSize: 10, fontWeight: "700", color: btn.color }}>{btn.label}</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Match / mismatch notes */}
                  {g.matchNote && (
                    <Text style={{ fontSize: 9, color: C.green, fontWeight: "500", marginTop: 5 }}>{g.matchNote}</Text>
                  )}
                  {g.mismatchNote && g.status !== "request-sent" && (
                    <Text style={{ fontSize: 9, color: C.red, fontWeight: "500", marginTop: 5 }}>{g.mismatchNote}</Text>
                  )}
                  {g.status === "request-sent" && (
                    <Text style={{ fontSize: 9, color: C.amberDark, fontWeight: "500", marginTop: 5 }}>
                      Request sent — waiting for group vote. You&apos;ll be notified of the outcome.
                    </Text>
                  )}
                </View>
              </View>
            );
          })}

          <View style={{ height: 20 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Group ID bottom-sheet */}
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
            <View style={{ width: 40, height: 4, backgroundColor: C.border, borderRadius: 2, alignSelf: "center", marginBottom: 18 }} />
            <Text style={{ fontSize: 16, fontWeight: "800", color: C.navy, marginBottom: 4 }}>Join a private Group</Text>
            <Text style={{ fontSize: 11, color: C.muted, marginBottom: 20, lineHeight: 17 }}>
              Ask the group creator or an existing member for the Group ID, then enter it below.
            </Text>
            <Text style={{ fontSize: 11, fontWeight: "600", color: C.navy, marginBottom: 8 }}>Group ID</Text>
            <TextInput
              value={groupId}
              onChangeText={(t) => { setGroupId(t); setIdError(""); }}
              placeholder="e.g. MNL-7X4Q"
              placeholderTextColor={C.muted}
              autoCapitalize="characters"
              autoCorrect={false}
              autoFocus
              style={{
                backgroundColor: C.cream2,
                borderRadius: 12,
                paddingHorizontal: 16,
                paddingVertical: 14,
                fontSize: 20,
                fontWeight: "800",
                color: C.navy,
                letterSpacing: 3,
                borderWidth: 1.5,
                borderColor: idError ? C.red : C.border,
                marginBottom: 6,
              }}
            />
            {idError ? (
              <Text style={{ fontSize: 10, color: C.red, marginBottom: 16 }}>{idError}</Text>
            ) : (
              <Text style={{ fontSize: 10, color: C.muted, marginBottom: 16 }}>
                Group IDs look like MNL-7X4Q — ask the creator or a member.
              </Text>
            )}
            <TouchableOpacity onPress={handlePrivateJoin}
              style={{ backgroundColor: C.lilac, borderRadius: 14, paddingVertical: 15, alignItems: "center", marginBottom: 10 }}>
              <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>Join Group</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={closeIdSheet}
              style={{ borderRadius: 14, paddingVertical: 12, alignItems: "center" }}>
              <Text style={{ fontSize: 12, color: C.muted }}>Cancel</Text>
            </TouchableOpacity>
          </Animated.View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
