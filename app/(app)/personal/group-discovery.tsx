import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useRef, useState } from "react";
import { Alert, Animated, KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const FILTER_TABS = ["Best match", "Co-ed", "Women Only", "Open", "Private"];

type GroupStatus = "your-group" | "auto-joined" | "open" | "request-sent" | "private";

type Group = {
  id: string;
  name: string;
  emoji: string;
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

// Maps known private Group IDs to group data IDs
const PRIVATE_GROUP_IDS: Record<string, string> = {
  "MNL-7X4Q": "g5",
  "SPT-9K2M": "g5",
};

const BASE_GROUPS: Group[] = [
  {
    id: "g1",
    name: "Spiti Adventure Crew",
    emoji: "🏔️",
    heroBg: "linear-gradient(#1a3a5c,#2196F3)",
    dest: "Manali → Spiti · Jun 14–22",
    dates: "Jun 14–22",
    tags: [
      { label: "👫 Co-ed", bg: P.lilacBg, color: P.lilac },
      { label: "25–35", bg: P.blueBg, color: P.blue },
      { label: "🏔️ Mountains", bg: P.amberMid, color: P.amberDark },
      { label: "Jun 14–22", bg: P.greenBg, color: P.green },
      { label: "Max 8", bg: P.cream2, color: P.muted },
    ],
    members: [
      { initials: "A", bg: P.coralBg, color: P.coral },
      { initials: "R", bg: P.lilacBg, color: P.lilac },
      { initials: "P", bg: P.greenBg, color: P.green },
      { initials: "S", bg: P.amberMid, color: P.amberDark },
    ],
    total: 6,
    max: 8,
    status: "auto-joined",
    footer: "Week · Mid budget",
    matchNote: "✓ You match all group criteria — auto-joined",
  },
  {
    id: "g2",
    name: "Manali Trekkers",
    emoji: "🌲",
    heroBg: "#1B5E20",
    dest: "Manali · Jun 15–20",
    dates: "Jun 15–20",
    tags: [
      { label: "👫 Co-ed", bg: P.lilacBg, color: P.lilac },
      { label: "25–35", bg: P.blueBg, color: P.blue },
      { label: "Max 10", bg: P.cream2, color: P.muted },
    ],
    members: [
      { initials: "N", bg: P.blueBg, color: P.blue },
      { initials: "K", bg: P.amberMid, color: P.amberDark },
    ],
    total: 4,
    max: 10,
    status: "open",
    footer: "Week · Budget-mid",
    mismatch: false,
  },
  {
    id: "g3",
    name: "Senior Mountain Club",
    emoji: "🏕️",
    heroBg: "#4A235A",
    dest: "Manali · Jun 16–22",
    dates: "Jun 16–22",
    tags: [
      { label: "👫 Co-ed", bg: P.lilacBg, color: P.lilac },
      { label: "40–55", bg: P.amberMid, color: P.amberDark },
      { label: "Max 8", bg: P.cream2, color: P.muted },
    ],
    members: [
      { initials: "V", bg: P.amberMid, color: P.amberDark },
      { initials: "M", bg: P.greenBg, color: P.green },
    ],
    total: 3,
    max: 8,
    status: "open",
    footer: "Week · Premium",
    mismatch: true,
    mismatchNote: "Your age (27) doesn't match group criteria (40–55)",
  },
  {
    id: "g4",
    name: "Himalayan Wanderers",
    emoji: "🦅",
    heroBg: "#0D3B6E",
    dest: "Manali · Jun 14–20",
    dates: "Jun 14–20",
    tags: [
      { label: "👫 Co-ed", bg: P.lilacBg, color: P.lilac },
      { label: "25–35", bg: P.blueBg, color: P.blue },
      { label: "Max 6", bg: P.cream2, color: P.muted },
    ],
    members: [
      { initials: "T", bg: P.blueBg, color: P.blue },
      { initials: "A", bg: P.coralBg, color: P.coral },
      { initials: "S", bg: P.greenBg, color: P.green },
      { initials: "R", bg: P.lilacBg, color: P.lilac },
      { initials: "P", bg: P.amberMid, color: P.amberDark },
      { initials: "D", bg: P.cream2, color: P.muted },
    ],
    total: 6,
    max: 6,
    status: "open",
    footer: "Week · Budget-mid",
    mismatch: false,
  },
  {
    id: "g5",
    name: "Summit Seekers (Private)",
    emoji: "🎒",
    heroBg: P.lilacDark,
    dest: "Manali · Jun 14–20",
    dates: "Jun 14–20",
    tags: [
      { label: "👫 Co-ed", bg: P.lilacBg, color: P.lilac },
      { label: "Max 6", bg: P.cream2, color: P.muted },
    ],
    members: [],
    total: 4,
    max: 6,
    status: "private",
    footer: "Invite only · No auto-join",
  },
];

export default function GroupDiscoveryScreen() {
  const [activeFilter, setActiveFilter] = useState(0);
  const [groups, setGroups] = useState<Group[]>(BASE_GROUPS);
  const [joinedBanner, setJoinedBanner] = useState<{ name: string; type: "joined" | "requested" } | null>(null);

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

  const params = useLocalSearchParams<{ newGroup?: string }>();
  const [newGroupInserted, setNewGroupInserted] = useState(false);
  React.useEffect(() => {
    if (params.newGroup && !newGroupInserted) {
      const ng: Group = {
        id: "new",
        name: "Manali Mountain Seekers",
        emoji: "🏔️",
        heroBg: "#1a3a5c",
        dest: "Manali, HP · Jun 14–20",
        dates: "Jun 14–20",
        tags: [
          { label: "👫 Co-ed", bg: P.lilacBg, color: P.lilac },
          { label: "25–35", bg: P.blueBg, color: P.blue },
          { label: "🏔️ Mountains", bg: P.amberMid, color: P.amberDark },
          { label: "Week", bg: P.greenBg, color: P.green },
          { label: "Max 6", bg: P.cream2, color: P.muted },
        ],
        members: [{ initials: "AM", bg: P.coralBg, color: P.coral }],
        total: 1,
        max: 6,
        status: "your-group",
        footer: "Mid-range · You created this",
        matchNote: "You created this group and are already a member.",
      };
      setGroups((p) => [ng, ...p]);
      setNewGroupInserted(true);
    }
  }, [params.newGroup]);

  const heroBgColor = (g: Group) => {
    if (g.heroBg.startsWith("linear-gradient")) return "#1a3a5c";
    return g.heroBg;
  };

  const isFull = (g: Group) => g.total >= g.max;

  const statusBadge = (g: Group) => {
    const full = isFull(g);
    if (full && g.status !== "your-group" && g.status !== "auto-joined") {
      return { bg: P.redBg, color: P.red, label: "🚫 Group Full" };
    }
    switch (g.status) {
      case "your-group":    return { bg: P.coralBg, color: P.coral, label: "✓ Your Group" };
      case "auto-joined":   return { bg: P.greenBg, color: P.green, label: "✓ Auto-joined" };
      case "request-sent":  return { bg: P.amberMid, color: P.amberDark, label: "⏳ Request Pending" };
      case "open":
        if (g.mismatch) return { bg: P.amberMid, color: P.amberDark, label: "⚠ Criteria Mismatch" };
        return { bg: "rgba(255,255,255,0.25)", color: "#fff", label: "Open · Auto-join" };
      case "private":       return { bg: P.navy, color: "#fff", label: "🔒 Private" };
    }
  };

  const joinBtn = (g: Group) => {
    const full = isFull(g);

    if (full && g.status !== "your-group" && g.status !== "auto-joined") {
      return {
        bg: P.cream2, color: P.muted, label: "🚫 Group Full", disabled: true,
        action: () => Alert.alert("Group Full", "This group has reached its maximum size. The group creator must increase the limit before anyone else can join."),
      };
    }

    switch (g.status) {
      case "your-group":
        return { bg: P.coralBg, color: P.coral, label: "💬 Open Chat", disabled: false, action: () => router.push("/(app)/personal/group-chat") };

      case "auto-joined":
        return { bg: P.greenBg, color: P.green, label: "✓ Open Chat", disabled: false, action: () => router.push("/(app)/personal/group-chat") };

      case "open": {
        if (g.mismatch) {
          return {
            bg: P.amber, color: "#fff", label: "Request to Join", disabled: false,
            action: () => {
              setGroups((prev) => prev.map((x) =>
                x.id === g.id ? { ...x, status: "request-sent" as GroupStatus } : x
              ));
              setJoinedBanner({ name: g.name, type: "requested" });
              setTimeout(() => setJoinedBanner(null), 4500);
            },
          };
        }
        return {
          bg: P.lilac, color: "#fff", label: "⚡ Auto-Join", disabled: false,
          action: () => {
            setGroups((prev) => prev.map((x) =>
              x.id === g.id ? {
                ...x, status: "auto-joined" as GroupStatus,
                total: x.total + 1,
                matchNote: "✓ Joined! All members have been notified.",
              } : x
            ));
            setJoinedBanner({ name: g.name, type: "joined" });
            setTimeout(() => {
              setJoinedBanner(null);
              router.push("/(app)/personal/group-chat");
            }, 1800);
          },
        };
      }

      case "request-sent":
        return {
          bg: P.amberMid, color: P.amberDark, label: "⏳ Request Pending", disabled: true,
          action: () => Alert.alert("Request Pending", "Your join request is waiting for the group to vote. You'll be notified once a decision is made."),
        };

      case "private":
        return {
          bg: P.cream2, color: P.muted, label: "Enter Group ID →", disabled: false,
          action: () => openIdSheet(),
        };
    }
  };

  const handlePrivateJoin = () => {
    const trimmedId = groupId.trim().toUpperCase();
    if (trimmedId.length < 6) {
      setIdError("Please enter a valid Group ID (e.g. MNL-7X4Q).");
      return;
    }
    const targetId = PRIVATE_GROUP_IDS[trimmedId];
    if (!targetId) {
      setIdError("No group found with that ID. Check with the group creator.");
      return;
    }
    const targetGroup = groups.find((g) => g.id === targetId);
    if (targetGroup && isFull(targetGroup)) {
      setIdError("This group is full. The creator must increase the group size first.");
      return;
    }
    closeIdSheet();
    setGroups((prev) => prev.map((x) =>
      x.id === targetId ? {
        ...x, status: "auto-joined" as GroupStatus,
        total: x.total + 1,
        matchNote: "✓ Joined via Group ID! All members have been notified.",
      } : x
    ));
    setTimeout(() => {
      setJoinedBanner({ name: targetGroup?.name ?? "the group", type: "joined" });
      setTimeout(() => {
        setJoinedBanner(null);
        router.push("/(app)/personal/group-chat");
      }, 1800);
    }, 280);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: P.lilac }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={P.lilac} />

      {/* Header */}
      <View style={{ backgroundColor: P.lilac, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 14 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 15, fontWeight: "700", color: "#fff" }}>Find a Group</Text>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.65)" }}>Matching your Manali trip · Jun 14–20</Text>
          </View>
        </View>
      </View>

      {/* Filter tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={{ backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: P.border, maxHeight: 38 }}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 7, paddingVertical: 6, alignItems: "center" }}>
        {FILTER_TABS.map((tab, i) => (
          <TouchableOpacity key={tab} onPress={() => setActiveFilter(i)}
            style={{ paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, borderWidth: 1,
              borderColor: i === activeFilter ? P.coral : P.border,
              backgroundColor: i === activeFilter ? P.coral : "#fff" }}>
            <Text style={{ fontSize: 10, fontWeight: i === activeFilter ? "700" : "400",
              color: i === activeFilter ? "#fff" : P.muted }}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView style={{ flex: 1, backgroundColor: P.cream }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

          {/* Join result banner */}
          {joinedBanner && (
            <View style={{ marginHorizontal: 14, marginTop: 10, marginBottom: 6,
              backgroundColor: joinedBanner.type === "joined" ? P.greenBg : P.amberMid,
              borderRadius: 10, padding: 10, flexDirection: "row", gap: 8 }}>
              <Text style={{ fontSize: 14 }}>{joinedBanner.type === "joined" ? "✅" : "⏳"}</Text>
              <View style={{ flex: 1 }}>
                {joinedBanner.type === "joined" ? (
                  <>
                    <Text style={{ fontSize: 10, fontWeight: "700", color: P.green }}>
                      You joined {joinedBanner.name}!
                    </Text>
                    <Text style={{ fontSize: 10, color: P.green, lineHeight: 15, marginTop: 2 }}>
                      All existing members have been notified. Opening chat…
                    </Text>
                  </>
                ) : (
                  <>
                    <Text style={{ fontSize: 10, fontWeight: "700", color: P.amberDark }}>
                      Join request sent to {joinedBanner.name}
                    </Text>
                    <Text style={{ fontSize: 10, color: P.amberDark, lineHeight: 15, marginTop: 2 }}>
                      You'll be notified once the group votes to accept you.
                    </Text>
                  </>
                )}
              </View>
            </View>
          )}

          {/* Auto-added notice */}
          <View style={{ marginHorizontal: 14, marginTop: joinedBanner ? 4 : 10, marginBottom: 6,
            backgroundColor: P.greenBg, borderRadius: 10, padding: 10, flexDirection: "row", gap: 8 }}>
            <Text style={{ fontSize: 14 }}>⚡</Text>
            <Text style={{ fontSize: 10, color: P.green, lineHeight: 15, flex: 1 }}>
              <Text style={{ fontWeight: "700" }}>You were auto-added!</Text> Spiti Adventure Crew matches your profile (Co-ed · 25–35 · Mountains · Jun) — you've been added automatically.
            </Text>
          </View>

          {/* Join criteria legend */}
          <View style={{ marginHorizontal: 14, marginBottom: 8, flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: P.lilac }} />
              <Text style={{ fontSize: 9, color: P.muted }}>Auto-join (criteria match)</Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: P.amber }} />
              <Text style={{ fontSize: 9, color: P.muted }}>Request to join (mismatch)</Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: P.red }} />
              <Text style={{ fontSize: 9, color: P.muted }}>Group full</Text>
            </View>
          </View>


          {filteredGroups.length === 0 ? (
            <View style={{ alignItems: "center", paddingTop: 48, paddingBottom: 32, paddingHorizontal: 24 }}>
              <Text style={{ fontSize: 32, marginBottom: 10 }}>🔍</Text>
              <Text style={{ fontSize: 14, fontWeight: "700", color: P.navy, marginBottom: 4 }}>No groups found</Text>
              <Text style={{ fontSize: 11, color: P.muted, textAlign: "center" }}>No groups match this filter.</Text>
            </View>
          ) : filteredGroups.map((g) => {
            const badge = statusBadge(g);
            const btn = joinBtn(g);
            const bgColor = heroBgColor(g);
            const full = isFull(g) && g.status !== "your-group" && g.status !== "auto-joined";

            return (
              <View key={g.id} style={{ marginHorizontal: 14, marginBottom: 12, backgroundColor: "#fff",
                borderWidth: 1.5, borderColor: full ? "#F5C6C2" : P.border,
                borderRadius: 16, overflow: "hidden", opacity: full ? 0.8 : 1 }}>

                {/* Hero */}
                <View style={{ height: 80, backgroundColor: bgColor, justifyContent: "flex-end", padding: 10 }}>
                  <Text style={{ position: "absolute", top: 14, alignSelf: "center", fontSize: 32 }}>{g.emoji}</Text>
                  <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 50,
                    backgroundColor: "rgba(0,0,0,0.4)" }} />
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", zIndex: 2 }}>
                    <View>
                      <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>{g.name}</Text>
                      <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.8)" }}>{g.dest}</Text>
                    </View>
                    <View style={{ backgroundColor: badge.bg, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 }}>
                      <Text style={{ fontSize: 8, fontWeight: "700", color: badge.color }}>{badge.label}</Text>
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
                    <Text style={{ fontSize: 9, color: full ? P.red : P.muted, marginLeft: g.members.length > 0 ? 14 : 0, fontWeight: full ? "600" : "400" }}>
                      {g.total} of {g.max} members
                      {g.status === "auto-joined" || g.status === "your-group" ? " · You ✓" : full ? " · Full" : ""}
                    </Text>
                  </View>

                  {/* Footer row */}
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <Text style={{ fontSize: 9, color: P.muted }}>{g.footer}</Text>
                    <TouchableOpacity onPress={btn.action} disabled={btn.disabled}
                      style={{ backgroundColor: btn.bg, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5,
                        opacity: btn.disabled ? 0.65 : 1 }}>
                      <Text style={{ fontSize: 10, fontWeight: "700", color: btn.color }}>{btn.label}</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Match / mismatch notes */}
                  {g.matchNote && (
                    <Text style={{ fontSize: 9, color: P.green, fontWeight: "500", marginTop: 5 }}>{g.matchNote}</Text>
                  )}
                  {g.mismatchNote && g.status !== "request-sent" && (
                    <Text style={{ fontSize: 9, color: P.red, fontWeight: "500", marginTop: 5 }}>⚠ {g.mismatchNote}</Text>
                  )}
                  {g.status === "request-sent" && (
                    <Text style={{ fontSize: 9, color: P.amberDark, fontWeight: "500", marginTop: 5 }}>
                      ⏳ Request sent — waiting for group vote. You'll be notified of the outcome.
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
            <View style={{ width: 40, height: 4, backgroundColor: P.border, borderRadius: 2, alignSelf: "center", marginBottom: 18 }} />
            <Text style={{ fontSize: 16, fontWeight: "800", color: P.navy, marginBottom: 4 }}>🔒 Join a Private Group</Text>
            <Text style={{ fontSize: 11, color: P.muted, marginBottom: 20, lineHeight: 17 }}>
              Ask the group creator or an existing member for the Group ID, then enter it below.
            </Text>
            <Text style={{ fontSize: 11, fontWeight: "600", color: P.navy, marginBottom: 8 }}>Group ID</Text>
            <TextInput
              value={groupId}
              onChangeText={(t) => { setGroupId(t); setIdError(""); }}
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
                borderColor: idError ? P.red : P.border,
                marginBottom: 6,
              }}
            />
            {idError ? (
              <Text style={{ fontSize: 10, color: P.red, marginBottom: 16 }}>⚠ {idError}</Text>
            ) : (
              <Text style={{ fontSize: 10, color: P.muted, marginBottom: 16 }}>
                Group IDs look like MNL-7X4Q — ask the creator or a member.
              </Text>
            )}
            <TouchableOpacity onPress={handlePrivateJoin}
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
    </SafeAreaView>
  );
}
