import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const MEMBERS_LIST = [
  {
    initials: "AM",
    bg: P.coralBg,
    color: P.coral,
    name: "aarav_travels (You)",
    city: "Delhi",
    joined: "Jun 10",
    isYou: true,
    voteActive: false,
  },
  {
    initials: "RS",
    bg: P.lilacBg,
    color: P.lilac,
    name: "rohan_adventures",
    city: "Delhi",
    joined: "Jun 10",
    isYou: false,
    voteActive: false,
  },
  {
    initials: "NK",
    bg: P.blueBg,
    color: P.blue,
    name: "neha_k_travels",
    city: "Mumbai",
    joined: "Jun 11",
    isYou: false,
    voteActive: false,
  },
  {
    initials: "KP",
    bg: P.redBg,
    color: P.red,
    name: "karan.peaks",
    city: "Bangalore",
    joined: "Jun 12",
    isYou: false,
    voteActive: true,
  },
];

const PENDING_REQUESTS = [
  {
    initials: "SM",
    bg: P.blueBg,
    color: P.blue,
    name: "saurav_m",
    city: "Pune · 42 yrs",
    mismatch: "⚠ Age 42 (criteria: 25–35)",
    note: "Group can vote to accept",
  },
];

export default function GroupMembersScreen() {
  const [subView, setSubView] = useState<"members" | "vote">("members");
  const [voteChoice, setVoteChoice] = useState<"yes" | "no" | null>(null);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={P.navy} />
      {/* Header */}
      <View
        style={{
          backgroundColor: P.lilac,
          paddingHorizontal: 16,
          paddingVertical: 12,
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
        }}
      >
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>
            Group Members
          </Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.65)" }}>
            Manali Explorers · {MEMBERS_LIST.length} members
          </Text>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: P.cream }}
        showsVerticalScrollIndicator={false}
      >
        {/* Equal membership notice */}
        <View
          style={{
            margin: 14,
            backgroundColor: P.lilacBg,
            borderWidth: 1,
            borderColor: P.lilacLight,
            borderRadius: 12,
            padding: 10,
            flexDirection: "row",
            gap: 8,
          }}
        >
          <Text style={{ fontSize: 14 }}>⚖️</Text>
          <Text
            style={{ fontSize: 10, color: P.lilac, lineHeight: 15, flex: 1 }}
          >
            <Text style={{ fontWeight: "700" }}>No admin in this group.</Text>{" "}
            All members are equal. Removing a member requires a vote — if
            &gt;50% agree, the member is removed.
          </Text>
        </View>

        {/* Auto-joined notice */}
        <View
          style={{
            marginHorizontal: 14,
            marginBottom: 10,
            backgroundColor: P.greenBg,
            borderWidth: 1,
            borderColor: "#B8E0CF",
            borderRadius: 12,
            padding: 10,
            flexDirection: "row",
            gap: 8,
          }}
        >
          <Text style={{ fontSize: 14 }}>✅</Text>
          <Text
            style={{ fontSize: 10, color: P.green, lineHeight: 15, flex: 1 }}
          >
            <Text style={{ fontWeight: "700" }}>3 members auto-joined</Text> —
            matched criteria (Co-ed · 25–35 · Jun 14–20 · Manali). No approval
            needed.
          </Text>
        </View>

        {/* Group size notice */}
        <View
          style={{
            marginHorizontal: 14,
            marginBottom: 10,
            backgroundColor: P.amberMid,
            borderWidth: 1,
            borderColor: "#E8D5A3",
            borderRadius: 12,
            padding: 10,
            flexDirection: "row",
            gap: 8,
          }}
        >
          <Text style={{ fontSize: 14 }}>ℹ️</Text>
          <Text
            style={{ fontSize: 10, color: P.amberDark, lineHeight: 15, flex: 1 }}
          >
            <Text style={{ fontWeight: "700" }}>Group size: {MEMBERS_LIST.length} of 6 members.</Text>{" "}
            If the group reaches its limit, no new members can join unless the
            creator increases the max group size.
          </Text>
        </View>

        {/* Pending join requests */}
        {PENDING_REQUESTS.length > 0 && (
          <View style={{ marginHorizontal: 14, marginBottom: 12 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginBottom: 8,
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: "700", color: P.navy }}>
                Join Requests
              </Text>
              <View
                style={{
                  backgroundColor: P.amber,
                  borderRadius: 20,
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                }}
              >
                <Text style={{ fontSize: 9, color: "#fff", fontWeight: "700" }}>
                  {PENDING_REQUESTS.length}
                </Text>
              </View>
            </View>
            {PENDING_REQUESTS.map((req) => (
              <View
                key={req.name}
                style={{
                  backgroundColor: "#fff",
                  borderWidth: 1.5,
                  borderColor: P.border,
                  borderRadius: 12,
                  padding: 11,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: req.bg,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "700",
                      color: req.color,
                    }}
                  >
                    {req.initials}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ fontSize: 11, fontWeight: "600", color: P.text }}
                  >
                    {req.name}
                  </Text>
                  <Text style={{ fontSize: 10, color: P.muted }}>
                    {req.city}
                  </Text>
                  <View
                    style={{
                      backgroundColor: P.redBg,
                      borderRadius: 6,
                      paddingHorizontal: 6,
                      paddingVertical: 2,
                      alignSelf: "flex-start",
                      marginTop: 3,
                    }}
                  >
                    <Text style={{ fontSize: 9, color: P.red }}>
                      {req.mismatch}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 9, color: P.muted, marginTop: 2 }}>
                    {req.note}
                  </Text>
                </View>
                <View style={{ gap: 6 }}>
                  <TouchableOpacity
                    style={{
                      backgroundColor: P.greenBg,
                      borderRadius: 8,
                      padding: 6,
                    }}
                  >
                    <Text style={{ fontSize: 12, color: P.green }}>✓</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{
                      backgroundColor: P.redBg,
                      borderRadius: 8,
                      padding: 6,
                    }}
                  >
                    <Text style={{ fontSize: 12, color: P.red }}>✕</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Members list */}
        <View style={{ marginHorizontal: 14, marginBottom: 12 }}>
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: P.navy,
              marginBottom: 8,
            }}
          >
            Members ({MEMBERS_LIST.length})
          </Text>
          <View
            style={{
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: P.border,
              borderRadius: 14,
              overflow: "hidden",
            }}
          >
            {MEMBERS_LIST.map((m, i) => (
              <View
                key={m.name}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  padding: 11,
                  gap: 10,
                  borderBottomWidth: i < MEMBERS_LIST.length - 1 ? 1 : 0,
                  borderBottomColor: P.cream2,
                  backgroundColor: m.voteActive ? P.redBg : "#fff",
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: m.bg,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: m.voteActive ? 2 : 0,
                    borderColor: P.red,
                  }}
                >
                  <Text
                    style={{ fontSize: 12, fontWeight: "700", color: m.color }}
                  >
                    {m.initials}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ fontSize: 11, fontWeight: "600", color: P.text }}
                  >
                    {m.name}
                  </Text>
                  <Text
                    style={{
                      fontSize: 10,
                      color: m.voteActive ? P.red : P.muted,
                    }}
                  >
                    {m.voteActive
                      ? "⚠ Vote to remove active (3 of 4 voted)"
                      : `${m.city} · Joined ${m.joined}`}
                  </Text>
                </View>
                {m.isYou ? (
                  <View
                    style={{
                      backgroundColor: P.cream2,
                      borderRadius: 20,
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                    }}
                  >
                    <Text style={{ fontSize: 9, color: P.muted }}>You</Text>
                  </View>
                ) : m.voteActive ? (
                  <TouchableOpacity
                    onPress={() => setSubView("vote")}
                    style={{
                      backgroundColor: P.redBg,
                      borderWidth: 1,
                      borderColor: P.red,
                      borderRadius: 8,
                      paddingHorizontal: 8,
                      paddingVertical: 4,
                    }}
                  >
                    <Text
                      style={{ fontSize: 9, color: P.red, fontWeight: "600" }}
                    >
                      View vote
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <View style={{ flexDirection: "row", gap: 5 }}>
                    <TouchableOpacity
                      style={{
                        backgroundColor: P.blueBg,
                        borderRadius: 8,
                        padding: 5,
                      }}
                    >
                      <Text style={{ fontSize: 10, color: P.blue }}>💬</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={{
                        backgroundColor: P.cream2,
                        borderRadius: 8,
                        padding: 5,
                      }}
                    >
                      <Text style={{ fontSize: 10, color: P.muted }}>⋯</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>

        {/* Vote sub-view (secondary flow inlined) */}
        {subView === "vote" && (
          <View
            style={{
              marginHorizontal: 14,
              marginBottom: 12,
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: P.redBg,
              borderRadius: 14,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                backgroundColor: P.redBg,
                padding: 10,
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Text style={{ fontSize: 16 }}>🗳️</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11, fontWeight: "700", color: P.red }}>
                  Vote to remove karan.peaks
                </Text>
                <Text style={{ fontSize: 9, color: P.muted }}>
                  Raised by rohan_adventures
                </Text>
              </View>
            </View>
            <View style={{ padding: 12 }}>
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "600",
                  color: P.text,
                  marginBottom: 6,
                }}
              >
                Vote progress
              </Text>
              <View
                style={{
                  height: 6,
                  backgroundColor: P.cream2,
                  borderRadius: 3,
                  overflow: "hidden",
                  marginBottom: 4,
                }}
              >
                <View
                  style={{
                    width: "50%",
                    height: "100%",
                    backgroundColor: P.red,
                    borderRadius: 3,
                  }}
                />
              </View>
              <Text style={{ fontSize: 10, color: P.muted, marginBottom: 10 }}>
                3 of 6 members voted · 1 more needed
              </Text>
              <Text
                style={{
                  fontSize: 9,
                  color: P.muted,
                  marginBottom: 8,
                  fontStyle: "italic",
                  textAlign: "center",
                }}
              >
                🔒 Votes are anonymous
              </Text>
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "700",
                  color: P.navy,
                  marginBottom: 8,
                }}
              >
                Your vote
              </Text>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <TouchableOpacity
                  onPress={() => setVoteChoice("yes")}
                  style={{
                    flex: 1,
                    padding: 10,
                    borderRadius: 10,
                    alignItems: "center",
                    backgroundColor: voteChoice === "yes" ? P.red : P.redBg,
                    borderWidth: 1.5,
                    borderColor: P.red,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "700",
                      color: voteChoice === "yes" ? "#fff" : P.red,
                    }}
                  >
                    ✕ Remove
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setVoteChoice("no")}
                  style={{
                    flex: 1,
                    padding: 10,
                    borderRadius: 10,
                    alignItems: "center",
                    backgroundColor: voteChoice === "no" ? P.green : P.greenBg,
                    borderWidth: 1.5,
                    borderColor: P.green,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "700",
                      color: voteChoice === "no" ? "#fff" : P.green,
                    }}
                  >
                    ✓ Keep
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* Group criteria */}
        <View style={{ marginHorizontal: 14, marginBottom: 8 }}>
          <Text
            style={{
              fontSize: 11,
              fontWeight: "700",
              color: P.navy,
              marginBottom: 6,
            }}
          >
            Group Criteria
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            {["Co-ed", "25–35", "🏔️ Manali", "Max 6", "Jun 14–20"].map((c) => (
              <View
                key={c}
                style={{
                  backgroundColor: P.lilacBg,
                  borderRadius: 20,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderWidth: 1,
                  borderColor: P.lilacLight,
                }}
              >
                <Text style={{ fontSize: 10, color: P.lilac }}>{c}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Invite + Leave */}
        <View style={{ marginHorizontal: 14, marginBottom: 8, gap: 8 }}>
          <TouchableOpacity
            onPress={() => router.push("/(app)/personal/group-invite")}
            style={{
              backgroundColor: P.lilacBg,
              borderWidth: 1.5,
              borderColor: P.lilacLight,
              borderRadius: 12,
              padding: 11,
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: "600", color: P.lilac }}>
              + Invite Friends
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setShowLeaveConfirm(true)}
            style={{
              backgroundColor: P.redBg,
              borderRadius: 12,
              padding: 11,
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: "600", color: P.red }}>
              🚪 Leave Group
            </Text>
          </TouchableOpacity>
          <Text style={{ fontSize: 9, color: P.muted, textAlign: "center" }}>
            Removal of a member requires &gt;50% group vote.
          </Text>
        </View>
        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Leave group confirmation + re-join options modal */}
      <Modal visible={showLeaveConfirm} transparent animationType="fade" onRequestClose={() => setShowLeaveConfirm(false)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <View style={{ backgroundColor: "#fff", borderRadius: 18, padding: 20, width: "100%" }}>
            <Text style={{ fontSize: 20, textAlign: "center", marginBottom: 8 }}>🚪</Text>
            <Text style={{ fontSize: 14, fontWeight: "700", color: P.navy, marginBottom: 6, textAlign: "center" }}>
              Leave Manali Explorers?
            </Text>
            <Text style={{ fontSize: 12, color: P.muted, marginBottom: 14, lineHeight: 17, textAlign: "center" }}>
              You will lose access to the group chat, shared expenses, and photos.
            </Text>

            {/* Re-join options info */}
            <View style={{ backgroundColor: P.lilacBg, borderRadius: 12, padding: 12, marginBottom: 16, gap: 8 }}>
              <Text style={{ fontSize: 11, fontWeight: "700", color: P.lilac, marginBottom: 2 }}>Want to re-join later?</Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: P.lilac, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontSize: 12, color: "#fff" }}>⚡</Text>
                </View>
                <Text style={{ fontSize: 11, color: P.navy, flex: 1 }}>
                  <Text style={{ fontWeight: "600" }}>Auto-join</Text> — re-join from Groups tab if your criteria still match
                </Text>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: P.navy, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontSize: 11, color: "#fff" }}>🔒</Text>
                </View>
                <Text style={{ fontSize: 11, color: P.navy, flex: 1 }}>
                  <Text style={{ fontWeight: "600" }}>Enter Group ID</Text> — ask a member for the group ID and re-join directly
                </Text>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: P.amber, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontSize: 12, color: "#fff" }}>✋</Text>
                </View>
                <Text style={{ fontSize: 11, color: P.navy, flex: 1 }}>
                  <Text style={{ fontWeight: "600" }}>Request to join</Text> — if the group settings change, request and the group votes
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: "row", gap: 10 }}>
              <TouchableOpacity
                onPress={() => setShowLeaveConfirm(false)}
                style={{ flex: 1, padding: 11, borderRadius: 10, backgroundColor: P.cream2, alignItems: "center" }}
              >
                <Text style={{ fontSize: 12, fontWeight: "600", color: P.muted }}>Stay</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setShowLeaveConfirm(false);
                  // dismiss group-members + group-chat, landing back on the Groups tab
                  router.dismiss(2);
                }}
                style={{ flex: 1, padding: 11, borderRadius: 10, backgroundColor: P.red, alignItems: "center" }}
              >
                <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>Leave Group</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
