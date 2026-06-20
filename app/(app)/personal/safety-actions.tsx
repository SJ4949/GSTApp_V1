import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

type ChatType = "personal" | "business" | "group";

const REPORT_REASONS = [
  "😤 Harassment",
  "🤖 Fake profile",
  "📢 Spam",
  "🚫 Inappropriate content",
  "💳 Fraud / Scam",
  "👤 Impersonation",
];

function OptionRow({
  iconBg,
  emoji,
  label,
  labelColor,
  hint,
  onPress,
}: {
  iconBg: string;
  emoji: string;
  label: string;
  labelColor?: string;
  hint?: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 11,
        paddingHorizontal: 14,
        borderBottomWidth: 1,
        borderBottomColor: P.cream2,
        gap: 12,
      }}
      activeOpacity={0.7}
    >
      <View
        style={{
          width: 34,
          height: 34,
          borderRadius: 8,
          backgroundColor: iconBg,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ fontSize: 17 }}>{emoji}</Text>
      </View>
      <Text
        style={{
          flex: 1,
          fontSize: 12,
          fontWeight: "600",
          color: labelColor ?? P.text,
        }}
      >
        {label}
      </Text>
      {hint && (
        <Text style={{ fontSize: 9, color: P.muted, maxWidth: 90, textAlign: "right" }}>
          {hint}
        </Text>
      )}
      <Text style={{ fontSize: 14, color: P.muted }}>›</Text>
    </TouchableOpacity>
  );
}

export default function SafetyActionsScreen() {
  const { type = "personal", name } = useLocalSearchParams<{
    type?: ChatType;
    name?: string;
  }>();

  const [showReport, setShowReport] = useState(false);
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

  const displayName =
    name ??
    (type === "personal"
      ? "rohan_adventures"
      : type === "business"
      ? "Snow Peak Lodge"
      : "Spiti Adventure Crew");

  const avatarContent =
    type === "personal" ? (
      <Text style={{ fontSize: 13, fontWeight: "700", color: P.lilac }}>RS</Text>
    ) : type === "business" ? (
      <Text style={{ fontSize: 18 }}>🏡</Text>
    ) : (
      <Text style={{ fontSize: 18 }}>🏔️</Text>
    );

  const avatarBg =
    type === "personal" ? P.lilacBg : type === "business" ? P.amberMid : P.lilacBg;

  const subLine =
    type === "personal"
      ? "Personal chat · Following each other"
      : type === "business"
      ? "Business account · Hotel · ✓ Verified"
      : "Group chat · 6 equal members";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={P.navy} />

      {/* Header */}
      <View
        style={{
          backgroundColor: P.navy,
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
        <View>
          <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>
            Chat Actions
          </Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.6)" }}>
            {type === "personal"
              ? `Personal chat · ${displayName}`
              : type === "business"
              ? `Business · ${displayName}`
              : `Group · ${displayName}`}
          </Text>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: P.cream }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 14, gap: 12 }}
      >
        {/* Context card */}
        <View
          style={{
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: P.border,
            borderRadius: 14,
            overflow: "hidden",
          }}
        >
          {/* Avatar + name header */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              padding: 14,
              borderBottomWidth: 1,
              borderBottomColor: P.cream2,
            }}
          >
            <View
              style={{
                width: 42,
                height: 42,
                borderRadius: 21,
                backgroundColor: avatarBg,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {avatarContent}
            </View>
            <View>
              <Text style={{ fontSize: 13, fontWeight: "700", color: P.navy }}>
                {displayName}
              </Text>
              <Text style={{ fontSize: 10, color: P.muted }}>{subLine}</Text>
            </View>
          </View>

          {/* Type-specific menu options */}
          {type === "personal" && (
            <>
              <OptionRow
                iconBg={P.blueBg}
                emoji="👁️"
                label="View profile"
                labelColor={P.blue}
                onPress={() => router.back()}
              />
              <OptionRow
                iconBg={P.greenBg}
                emoji="🔇"
                label={muted ? "Unmute notifications" : "Mute notifications"}
                onPress={() => setMuted((v) => !v)}
              />
              <OptionRow
                iconBg={P.cream2}
                emoji="📌"
                label="Pin conversation"
                onPress={() => router.back()}
              />
              <OptionRow
                iconBg={P.amberMid}
                emoji="🚫"
                label="Block @rohan_adventures"
                labelColor={P.amberDark}
                hint="They can't message you"
                onPress={() => router.back()}
              />
              <OptionRow
                iconBg={P.redBg}
                emoji="🚩"
                label="Report user"
                labelColor={P.red}
                hint="Harassment / Spam"
                onPress={() => setShowReport((v) => !v)}
              />
            </>
          )}

          {type === "business" && (
            <>
              <OptionRow
                iconBg={P.blueBg}
                emoji="🏢"
                label="View business profile"
                labelColor={P.blue}
                onPress={() =>
                  router.push("/(app)/personal/business-profile")
                }
              />
              <OptionRow
                iconBg={P.greenBg}
                emoji="🔇"
                label={muted ? "Unmute notifications" : "Mute notifications"}
                onPress={() => setMuted((v) => !v)}
              />
              <OptionRow
                iconBg={P.cream2}
                emoji="📋"
                label="View booking history"
                onPress={() =>
                  router.push("/(app)/personal/booking-payment")
                }
              />
              <OptionRow
                iconBg={P.redBg}
                emoji="🚩"
                label="Report business"
                labelColor={P.red}
                hint="Fraud / No-show"
                onPress={() => setShowReport((v) => !v)}
              />
            </>
          )}

          {type === "group" && (
            <>
              <OptionRow
                iconBg={P.blueBg}
                emoji="👥"
                label="View members & vote"
                labelColor={P.blue}
                onPress={() => router.push("/(app)/personal/group-members")}
              />
              <OptionRow
                iconBg={P.greenBg}
                emoji="🔇"
                label={muted ? "Unmute group" : "Mute group"}
                onPress={() => setMuted((v) => !v)}
              />
              <OptionRow
                iconBg={P.amberMid}
                emoji="🗳️"
                label="Start vote to remove a member"
                labelColor={P.amberDark}
                onPress={() => router.push("/(app)/personal/group-members")}
              />
              <OptionRow
                iconBg={P.redBg}
                emoji="🚪"
                label="Leave this group"
                labelColor={P.red}
                onPress={() => setShowLeaveConfirm(true)}
              />
            </>
          )}
        </View>

        {/* Report form — shown inline when Report is tapped */}
        {showReport && (
          <View
            style={{
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: P.border,
              borderRadius: 14,
              overflow: "hidden",
            }}
          >
            {/* Section label */}
            <View
              style={{
                paddingHorizontal: 14,
                paddingVertical: 9,
                borderBottomWidth: 1,
                borderBottomColor: P.cream2,
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "700",
                  color: P.muted,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                Report a {type === "business" ? "business" : "user"}
              </Text>
            </View>

            {/* Reason chips */}
            <View style={{ padding: 14, paddingBottom: 10 }}>
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "600",
                  color: P.navy,
                  marginBottom: 8,
                }}
              >
                Select reason
              </Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                {REPORT_REASONS.map((r) => {
                  const sel = selectedReason === r;
                  return (
                    <TouchableOpacity
                      key={r}
                      onPress={() => setSelectedReason(sel ? null : r)}
                      style={{
                        backgroundColor: sel ? P.coralBg : P.cream2,
                        borderWidth: 1,
                        borderColor: sel ? P.coral : P.border,
                        borderRadius: 20,
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                      }}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={{
                          fontSize: 10,
                          color: sel ? P.coral : P.muted,
                          fontWeight: sel ? "600" : "400",
                        }}
                      >
                        {r}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Additional details */}
            <View
              style={{
                paddingHorizontal: 14,
                paddingBottom: 10,
                borderTopWidth: 1,
                borderTopColor: P.cream2,
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  color: P.muted,
                  marginBottom: 6,
                  marginTop: 10,
                }}
              >
                Additional details (optional)
              </Text>
              <View
                style={{
                  backgroundColor: P.cream2,
                  borderWidth: 1,
                  borderColor: P.border,
                  borderRadius: 10,
                  padding: 10,
                  minHeight: 50,
                }}
              >
                <Text style={{ fontSize: 11, color: P.muted }}>
                  Describe what happened…
                </Text>
              </View>
            </View>

            {/* Submit */}
            <View style={{ padding: 12, paddingTop: 4 }}>
              <TouchableOpacity
                onPress={() => router.back()}
                style={{
                  backgroundColor: selectedReason ? P.coral : P.cream2,
                  borderRadius: 10,
                  padding: 11,
                  alignItems: "center",
                }}
                activeOpacity={selectedReason ? 0.85 : 1}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "700",
                    color: selectedReason ? "#fff" : P.muted,
                  }}
                >
                  Submit Report 🚩
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Leave group confirmation modal */}
      <Modal visible={showLeaveConfirm} transparent animationType="fade" onRequestClose={() => setShowLeaveConfirm(false)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <View style={{ backgroundColor: "#fff", borderRadius: 18, padding: 20, width: "100%" }}>
            <Text style={{ fontSize: 20, textAlign: "center", marginBottom: 8 }}>🚪</Text>
            <Text style={{ fontSize: 14, fontWeight: "700", color: P.navy, marginBottom: 6, textAlign: "center" }}>
              Leave {displayName}?
            </Text>
            <Text style={{ fontSize: 12, color: P.muted, marginBottom: 14, lineHeight: 17, textAlign: "center" }}>
              You will lose access to the group chat, shared expenses, and photos.
            </Text>

            {/* Re-join options */}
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
                  // dismiss safety-actions + group-chat, landing back on the Groups tab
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
