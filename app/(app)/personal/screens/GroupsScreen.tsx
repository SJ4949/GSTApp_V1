import React, { useRef, useState } from "react";
import {
  Alert,
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { P } from "../tokens";

const FILTER_TABS = ["Matching (4)", "My Groups (2)", "Trending", "Couples", "Women Only"];

type GroupStatus = "open" | "member" | "restricted" | "request-sent" | "full";

type Group = {
  id: string;
  name: string;
  emoji: string;
  heroBg: string;
  dest: string;
  dates: string;
  datesFull: string;
  tags: string[];
  members: string[];
  total: number;
  max: number;
  status: GroupStatus;
  statusBadge: string;
  mismatch?: string;
  matchNote?: string;
};

const BASE_GROUPS: Group[] = [
  {
    id: "g1", name: "Spiti Adventure Crew", emoji: "🏔️", heroBg: "#1a3a5c",
    dest: "Manali → Spiti Valley", dates: "Jun 14–22", datesFull: "Jun 14 – Jun 22 · 8 days",
    tags: ["🏔️ Adventure", "25–35", "Co-ed", "Jun 14–22"],
    members: ["A", "R", "P", "S"], total: 6, max: 8,
    status: "open", statusBadge: "Open",
    matchNote: "✓ You match all criteria — auto-join available",
  },
  {
    id: "g2", name: "Manali Explorers", emoji: "🕌", heroBg: "#7B1FA2",
    dest: "Manali, HP", dates: "Jun 14–20", datesFull: "Jun 14 – Jun 20",
    tags: ["🌿 Nature", "18–25", "Co-ed"],
    members: ["A", "N", "K"], total: 3, max: 6,
    status: "member", statusBadge: "Your Group",
  },
  {
    id: "g3", name: "Women's Trek Group", emoji: "🌲", heroBg: "#1B5E20",
    dest: "Manali Trekking Circuit", dates: "Jun 15–19", datesFull: "Jun 15 – Jun 19",
    tags: ["♀ Women Only", "🥾 Trek", "25–40"],
    members: ["P", "S", "R"], total: 4, max: 10,
    status: "restricted", statusBadge: "Women Only",
    mismatch: "⚠ Criteria mismatch: Women Only group · Group votes on exceptions",
  },
  {
    id: "g4", name: "Himalayan Wanderers", emoji: "🦅", heroBg: "#0D3B6E",
    dest: "Manali · High Camp", dates: "Jun 14–20", datesFull: "Jun 14 – Jun 20 · 6 days",
    tags: ["🏔️ Trek", "25–35", "Co-ed"],
    members: ["T", "A", "S", "R", "P", "D"], total: 8, max: 8,
    status: "full", statusBadge: "Full",
    mismatch: "🚫 Group is full — cannot accept new members",
  },
];

// Known private group IDs for demo
const PRIVATE_GROUP_IDS: Record<string, { name: string; emoji: string }> = {
  "MNL-7X4Q": { name: "Summit Seekers", emoji: "🎒" },
  "SPT-9K2M": { name: "Spiti Private Crew", emoji: "🏕️" },
};

function joinBtnProps(g: Group): { label: string; bg: string; color: string; disabled: boolean } {
  switch (g.status) {
    case "member":       return { label: "💬 Open Chat", bg: P.greenBg, color: P.green, disabled: false };
    case "open":         return { label: "⚡ Auto-Join", bg: P.lilac, color: "#fff", disabled: false };
    case "restricted":   return { label: "Request to Join", bg: P.amber, color: "#fff", disabled: false };
    case "request-sent": return { label: "⏳ Pending", bg: P.amberMid, color: P.amberDark, disabled: true };
    case "full":         return { label: "🚫 Group Full", bg: P.cream2, color: P.muted, disabled: true };
  }
}

function statusBadgeProps(g: Group): { bg: string; color: string } {
  switch (g.status) {
    case "member":       return { bg: P.greenBg, color: P.green };
    case "open":         return { bg: "rgba(255,255,255,0.22)", color: "#fff" };
    case "restricted":   return { bg: P.coralBg, color: P.coral };
    case "request-sent": return { bg: P.amberMid, color: P.amberDark };
    case "full":         return { bg: P.redBg, color: P.red };
  }
}

export default function GroupsScreen({ onNavigate }: { onNavigate: (s: string) => void }) {
  const [activeFilter, setActiveFilter] = useState(0);
  const [groups, setGroups] = useState<Group[]>(BASE_GROUPS);
  const [joinedId, setJoinedId] = useState<string | null>(null);

  // Filter groups based on active filter tab
  const filteredGroups = groups.filter((g) => {
    if (activeFilter === 0) return true;                                       // Matching (all)
    if (activeFilter === 1) return g.status === "member";                      // My Groups
    if (activeFilter === 2) return g.status === "open";                        // Trending (open groups)
    if (activeFilter === 3) return g.tags.some(t => t.toLowerCase().includes("co-ed"));  // Couples/Co-ed
    if (activeFilter === 4) return g.tags.some(t => t.toLowerCase().includes("women")); // Women Only
    return true;
  });

  // Group ID bottom-sheet state
  const [showIdSheet, setShowIdSheet] = useState(false);
  const [groupId, setGroupId] = useState("");
  const [idError, setIdError] = useState("");
  const slideAnim = useRef(new Animated.Value(300)).current;

  const openIdSheet = () => {
    setGroupId("");
    setIdError("");
    setShowIdSheet(true);
    Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
      tension: 65,
      friction: 11,
    }).start();
  };

  const closeIdSheet = () => {
    Animated.timing(slideAnim, {
      toValue: 300,
      duration: 220,
      useNativeDriver: true,
    }).start(() => setShowIdSheet(false));
  };

  const handlePrivateJoin = () => {
    const trimmed = groupId.trim().toUpperCase();
    if (trimmed.length < 6) {
      setIdError("Please enter a valid Group ID (e.g. MNL-7X4Q).");
      return;
    }
    const match = PRIVATE_GROUP_IDS[trimmed];
    if (!match) {
      setIdError("No group found with that ID. Double-check and try again.");
      return;
    }
    closeIdSheet();
    setTimeout(() => {
      onNavigate("group-chat");
    }, 300);
  };

  const handleJoin = (g: Group) => {
    if (g.status === "member") {
      onNavigate("group-chat");
      return;
    }
    if (g.status === "full") {
      Alert.alert(
        "Group Full",
        "This group has reached its maximum size. The group creator must increase the limit before anyone else can join."
      );
      return;
    }
    if (g.status === "request-sent") {
      Alert.alert("Request Pending", "Your join request is waiting for the group to vote. You'll be notified once a decision is made.");
      return;
    }
    if (g.status === "open") {
      setGroups((prev) =>
        prev.map((x) =>
          x.id === g.id ? { ...x, status: "member" as GroupStatus, total: x.total + 1, statusBadge: "Your Group", matchNote: "✓ Joined! All members have been notified." } : x
        )
      );
      setJoinedId(g.id);
      setTimeout(() => {
        setJoinedId(null);
        onNavigate("group-chat");
      }, 1600);
      return;
    }
    if (g.status === "restricted") {
      Alert.alert(
        "Criteria Mismatch",
        `${g.mismatch?.replace("⚠ ", "") ?? "You don't fully match this group's criteria."}\n\nYou can still request to join — the group will vote to accept you.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Send Join Request",
            onPress: () => {
              setGroups((prev) =>
                prev.map((x) =>
                  x.id === g.id ? { ...x, status: "request-sent" as GroupStatus, statusBadge: "Pending" } : x
                )
              );
              setJoinedId(g.id);
              setTimeout(() => setJoinedId(null), 4000);
            },
          },
        ]
      );
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: P.cream }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={{ backgroundColor: P.lilac, paddingHorizontal: 18, paddingTop: 36, paddingBottom: 14 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <View>
              <Text style={{ fontSize: 18, fontWeight: "800", color: "#fff" }}>Travel Groups</Text>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.65)", marginTop: 1 }}>Find your travel crew</Text>
            </View>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {/* Enter Group ID button */}
              <TouchableOpacity
                onPress={openIdSheet}
                style={{ backgroundColor: "rgba(255,255,255,0.18)", borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6,
                  borderWidth: 1, borderColor: "rgba(255,255,255,0.3)", flexDirection: "row", alignItems: "center", gap: 5 }}>
                <Text style={{ fontSize: 12 }}>🔒</Text>
                <Text style={{ fontSize: 10, fontWeight: "600", color: "#fff" }}>Enter ID</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => onNavigate("create-group")}
                style={{ backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 }}>
                <Text style={{ fontSize: 11, fontWeight: "700", color: "#fff" }}>⚙️</Text>
              </TouchableOpacity>
            </View>
          </View>
          {/* Filter tabs */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ flexDirection: "row", gap: 7 }}>
              {FILTER_TABS.map((tab, i) => (
                <TouchableOpacity key={tab} onPress={() => setActiveFilter(i)}
                  style={{ paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20,
                    backgroundColor: i === activeFilter ? "#fff" : "transparent",
                    borderWidth: 1, borderColor: i === activeFilter ? "#fff" : "rgba(255,255,255,0.3)" }}>
                  <Text style={{ fontSize: 10, fontWeight: i === activeFilter ? "700" : "400",
                    color: i === activeFilter ? P.lilac : "rgba(255,255,255,0.85)" }}>{tab}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* AI match info */}
        <View style={{ margin: 10, marginBottom: 6, backgroundColor: P.lilacBg, borderWidth: 1, borderColor: P.lilacLight,
          borderRadius: 10, padding: 9 }}>
          <Text style={{ fontSize: 10, color: P.lilac }}>
            🤖 Showing groups matching your Manali trip (Jun 14–20) and your preferences.
          </Text>
        </View>

        {/* Group limit indicator */}
        <View style={{ marginHorizontal: 10, marginBottom: 10, backgroundColor: P.amberLight, borderWidth: 1,
          borderColor: P.amberMid, borderRadius: 10, padding: 9, flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text style={{ fontSize: 14 }}>👥</Text>
          <Text style={{ fontSize: 9, color: "#8B6A3A", flex: 1 }}>
            You are in <Text style={{ fontWeight: "700" }}>11 of 15</Text> free groups ·{" "}
            <Text style={{ color: P.coral, fontWeight: "600" }}>Get more slots →</Text>
          </Text>
        </View>

        {/* Group cards */}
        {filteredGroups.length === 0 ? (
          <View style={{ alignItems: "center", paddingTop: 48, paddingBottom: 32, paddingHorizontal: 24 }}>
            <Text style={{ fontSize: 32, marginBottom: 10 }}>🔍</Text>
            <Text style={{ fontSize: 14, fontWeight: "700", color: P.navy, marginBottom: 4 }}>No groups found</Text>
            <Text style={{ fontSize: 11, color: P.muted, textAlign: "center" }}>No groups match this filter. Try a different category.</Text>
          </View>
        ) : (
          filteredGroups.map((g) => {
          const btn = joinBtnProps(g);
          const badge = statusBadgeProps(g);
          const isFull = g.status === "full";
          const justJoined = joinedId === g.id;
          return (
            <TouchableOpacity key={g.id}
              onPress={() => g.status === "member" ? onNavigate("group-chat") : undefined}
              activeOpacity={g.status === "member" ? 0.8 : 1}
              style={{ marginHorizontal: 14, marginBottom: 12, backgroundColor: "#fff",
                borderWidth: 1.5, borderColor: isFull ? "#F5C6C2" : P.border,
                borderRadius: 14, overflow: "hidden", opacity: isFull ? 0.8 : 1 }}>
              {/* Hero */}
              <View style={{ height: 80, backgroundColor: g.heroBg, alignItems: "center", justifyContent: "flex-end", paddingBottom: 8 }}>
                <Text style={{ position: "absolute", top: 12, left: "50%", fontSize: 32, marginLeft: -20 }}>{g.emoji}</Text>
                <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.35)" }} />
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", width: "100%", paddingHorizontal: 10 }}>
                  <View>
                    <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>{g.name}</Text>
                    <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.8)" }}>{g.dest}</Text>
                  </View>
                  <View style={{ backgroundColor: badge.bg, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 }}>
                    <Text style={{ fontSize: 8, fontWeight: "700", color: badge.color }}>{g.statusBadge}</Text>
                  </View>
                </View>
              </View>
              {/* Body */}
              <View style={{ padding: 10, paddingBottom: 8 }}>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 5, marginBottom: 8 }}>
                  {g.tags.map((tag) => (
                    <View key={tag} style={{ backgroundColor: P.lilacBg, borderRadius: 20, paddingHorizontal: 7, paddingVertical: 3 }}>
                      <Text style={{ fontSize: 9, color: P.lilac }}>{tag}</Text>
                    </View>
                  ))}
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
                  {g.members.slice(0, 4).map((m, i) => (
                    <View key={i} style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: P.coralBg,
                      borderWidth: 2, borderColor: "#fff", alignItems: "center", justifyContent: "center", marginLeft: i > 0 ? -8 : 0 }}>
                      <Text style={{ fontSize: 9, fontWeight: "600", color: P.coral }}>{m}</Text>
                    </View>
                  ))}
                  <Text style={{ fontSize: 9, color: isFull ? P.red : P.muted, marginLeft: 14, fontWeight: isFull ? "600" : "400" }}>
                    {g.total} of {g.max} members{isFull ? " · Full" : ""}
                  </Text>
                </View>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Text style={{ fontSize: 9, color: P.muted }}>{g.datesFull}</Text>
                  {justJoined && g.status !== "member" ? (
                    <View style={{ backgroundColor: P.amberMid, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 5 }}>
                      <Text style={{ fontSize: 10, fontWeight: "600", color: P.amberDark }}>⏳ Request sent</Text>
                    </View>
                  ) : justJoined ? (
                    <View style={{ backgroundColor: P.greenBg, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 5 }}>
                      <Text style={{ fontSize: 10, fontWeight: "600", color: P.green }}>✓ Joined!</Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      onPress={() => handleJoin(g)}
                      disabled={btn.disabled}
                      style={{ backgroundColor: btn.bg, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 5,
                        opacity: btn.disabled ? 0.65 : 1 }}>
                      <Text style={{ fontSize: 10, fontWeight: "600", color: btn.color }}>{btn.label}</Text>
                    </TouchableOpacity>
                  )}
                </View>
                {g.matchNote && g.status !== "restricted" && (
                  <Text style={{ fontSize: 9, color: g.status === "member" ? P.green : P.green, marginTop: 5, fontWeight: "500" }}>{g.matchNote}</Text>
                )}
                {g.mismatch && g.status === "restricted" && (
                  <Text style={{ fontSize: 9, color: P.red, marginTop: 5, fontWeight: "500" }}>{g.mismatch}</Text>
                )}
                {g.status === "request-sent" && (
                  <Text style={{ fontSize: 9, color: P.amberDark, marginTop: 5, fontWeight: "500" }}>
                    ⏳ Request pending — you'll be notified when the group votes.
                  </Text>
                )}
                {isFull && (
                  <Text style={{ fontSize: 9, color: P.red, marginTop: 5, fontWeight: "500" }}>
                    🚫 Group is full. Creator must increase group size to allow new members.
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          );
        })
        )}

        {/* Browse more groups CTA */}
        <TouchableOpacity
          onPress={() => onNavigate("group-discovery")}
          style={{ marginHorizontal: 14, marginBottom: 16, backgroundColor: P.lilacBg, borderWidth: 1.5,
            borderColor: P.lilacLight, borderRadius: 14, padding: 14, alignItems: "center", flexDirection: "row",
            justifyContent: "center", gap: 8 }}>
          <Text style={{ fontSize: 14 }}>🔍</Text>
          <Text style={{ fontSize: 12, fontWeight: "600", color: P.lilac }}>Browse all groups</Text>
          <Text style={{ fontSize: 12, color: P.lilac }}>→</Text>
        </TouchableOpacity>

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Group ID bottom sheet */}
      <Modal visible={showIdSheet} transparent animationType="none" onRequestClose={closeIdSheet}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
          {/* Dim overlay */}
          <TouchableWithoutFeedback onPress={closeIdSheet}>
            <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)" }} />
          </TouchableWithoutFeedback>

          {/* Sliding panel */}
          <Animated.View style={{
            transform: [{ translateY: slideAnim }],
            backgroundColor: "#fff",
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            paddingHorizontal: 20,
            paddingTop: 16,
            paddingBottom: Platform.OS === "ios" ? 36 : 24,
          }}>
            {/* Handle bar */}
            <View style={{ width: 40, height: 4, backgroundColor: P.border, borderRadius: 2, alignSelf: "center", marginBottom: 18 }} />

            <Text style={{ fontSize: 16, fontWeight: "800", color: P.navy, marginBottom: 4 }}>🔒 Join a Private Group</Text>
            <Text style={{ fontSize: 11, color: P.muted, marginBottom: 20, lineHeight: 17 }}>
              Ask the group creator or an existing member to share the Group ID, then enter it below to join.
            </Text>

            <Text style={{ fontSize: 11, fontWeight: "600", color: P.navy, marginBottom: 8 }}>Group ID</Text>
            <TextInput
              value={groupId}
              onChangeText={(t) => { setGroupId(t); setIdError(""); }}
              placeholder="e.g. MNL-7X4Q"
              placeholderTextColor={P.muted}
              autoCapitalize="characters"
              autoCorrect={false}
              style={{
                backgroundColor: P.cream2,
                borderRadius: 12,
                paddingHorizontal: 16,
                paddingVertical: 14,
                fontSize: 18,
                fontWeight: "800",
                color: P.navy,
                letterSpacing: 3,
                borderWidth: 1.5,
                borderColor: idError ? P.red : P.border,
                marginBottom: 6,
              }}
            />
            {idError ? (
              <Text style={{ fontSize: 10, color: P.red, marginBottom: 14 }}>⚠ {idError}</Text>
            ) : (
              <Text style={{ fontSize: 10, color: P.muted, marginBottom: 14 }}>
                Group IDs are case-insensitive, e.g. MNL-7X4Q
              </Text>
            )}

            <TouchableOpacity
              onPress={handlePrivateJoin}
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
