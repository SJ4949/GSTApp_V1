import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ActivityIndicator, Alert, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCreateSafetyReportMutation } from "@/store/apiSlice";
import { FieldHeader } from "@/components/ui/FieldHeader";
import { Icon, IconName } from "@/components/ui/Icon";
import { font, radius, useTheme } from "@/theme";
import { useFieldColors } from "./tokens";

type ChatType = "personal" | "business" | "group";

// The label is the value sent to /safety/reports; the icon is a lookup so the
// stored reason stays plain text.
const REPORT_REASONS = [
  "Harassment",
  "Fake profile",
  "Spam",
  "Inappropriate content",
  "Fraud / Scam",
  "Impersonation",
];

const REASON_ICON: Record<string, IconName> = {
  "Harassment": "warning",
  "Fake profile": "robot",
  "Spam": "notifications",
  "Inappropriate content": "block",
  "Fraud / Scam": "money",
  "Impersonation": "person",
};

function OptionRow({
  iconBg,
  icon,
  label,
  labelColor,
  hint,
  onPress,
}: {
  iconBg: string;
  icon: IconName;
  label: string;
  labelColor?: string;
  hint?: string;
  onPress?: () => void;
}) {
  const C = useFieldColors();
  const { t } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 11,
        paddingHorizontal: 14,
        borderBottomWidth: 1,
        borderBottomColor: C.cream2,
        gap: 12,
      }}
      activeOpacity={0.7}
    >
      <View
        style={{
          width: 34,
          height: 34,
          borderRadius: radius.sm,
          backgroundColor: iconBg,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon name={icon} size={16} color={labelColor ?? C.muted} weight="fill" />
      </View>
      <Text
        style={{
          flex: 1,
          fontSize: 12,
          fontFamily: font.bodySemi,
          color: labelColor ?? C.text,
        }}
      >
        {label}
      </Text>
      {hint && (
        <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: C.muted, maxWidth: 90, textAlign: "right" }}>
          {hint}
        </Text>
      )}
      <Icon name="forward" size={13} color={t.faint} weight="bold" />
    </TouchableOpacity>
  );
}

export default function SafetyActionsScreen() {
  const C = useFieldColors();
  const { type = "personal", name, listingId, groupId } = useLocalSearchParams<{
    type?: ChatType;
    name?: string;
    listingId?: string;
    groupId?: string;
  }>();

  const { t } = useTheme();
  const [createSafetyReport, { isLoading: reporting }] = useCreateSafetyReportMutation();

  const [showReport, setShowReport] = useState(false);
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  // The details box used to be a plain View, so there was nowhere to type.
  const [reportDetails, setReportDetails] = useState("");
  const [muted, setMuted] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

  // "Submit Report" only called router.back(); the report was never sent even
  // though /safety/reports already existed.
  const submitReport = async () => {
    if (!selectedReason || reporting) return;
    try {
      await createSafetyReport({
        targetType: type,
        targetName: displayName,
        reason: selectedReason,
        details: reportDetails.trim() || undefined,
      }).unwrap();
      Alert.alert("Report submitted", "Thanks — our safety team will review this.", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (e: any) {
      Alert.alert("Couldn't submit", e?.data?.error ?? "Please try again.");
    }
  };

  const displayName =
    name ??
    (type === "personal"
      ? "rohan_adventures"
      : type === "business"
      ? "Snow Peak Lodge"
      : "Spiti Adventure Crew");

  const avatarContent =
    type === "personal" ? (
      <Text style={{ fontSize: 13, fontWeight: "700", color: C.lilac }}>RS</Text>
    ) : type === "business" ? (
      <Icon name="hotel" size={18} color={C.amberDark} weight="fill" />
    ) : (
      <Icon name="groups" size={18} color={C.lilac} weight="fill" />
    );

  const avatarBg =
    type === "personal" ? C.lilacBg : type === "business" ? C.amberMid : C.lilacBg;

  const subLine =
    type === "personal"
      ? "Personal chat · Following each other"
      : type === "business"
      ? "Business account · Hotel · Verified"
      : "Group chat · 6 equal members";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />
      <FieldHeader
        title="Chat actions"
        sub={
          type === "personal"
            ? `Personal chat · ${displayName}`
            : type === "business"
              ? `Business · ${displayName}`
              : `Group · ${displayName}`
        }
      />

      <ScrollView
        style={{ flex: 1, backgroundColor: C.cream }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 14, gap: 12 }}
      >
        {/* Context card */}
        <View
          style={{
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: C.border,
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
              borderBottomColor: C.cream2,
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
              <Text style={{ fontSize: 13, fontWeight: "700", color: C.navy }}>
                {displayName}
              </Text>
              <Text style={{ fontSize: 10, color: C.muted }}>{subLine}</Text>
            </View>
          </View>

          {/* Type-specific menu options */}
          {type === "personal" && (
            <>
              <OptionRow
                iconBg={C.blueBg}
                icon="eye"
                label="View profile"
                labelColor={C.blue}
                onPress={() => router.back()}
              />
              <OptionRow
                iconBg={C.greenBg}
                icon="mute"
                label={muted ? "Unmute notifications" : "Mute notifications"}
                onPress={() => setMuted((v) => !v)}
              />
              <OptionRow
                iconBg={C.cream2}
                icon="pin"
                label="Pin conversation"
                onPress={() => router.back()}
              />
              <OptionRow
                iconBg={C.amberMid}
                icon="block"
                label="Block @rohan_adventures"
                labelColor={C.amberDark}
                hint="They can't message you"
                onPress={() => router.back()}
              />
              <OptionRow
                iconBg={C.redBg}
                icon="flag"
                label="Report user"
                labelColor={C.red}
                hint="Harassment / Spam"
                onPress={() => setShowReport((v) => !v)}
              />
            </>
          )}

          {type === "business" && (
            <>
              <OptionRow
                iconBg={C.blueBg}
                icon="company"
                label="View business profile"
                labelColor={C.blue}
                onPress={() =>
                  router.push({
                    pathname: "/(app)/personal/business-profile",
                    params: listingId ? { id: listingId } : {},
                  })
                }
              />
              <OptionRow
                iconBg={C.greenBg}
                icon="mute"
                label={muted ? "Unmute notifications" : "Mute notifications"}
                onPress={() => setMuted((v) => !v)}
              />
              <OptionRow
                iconBg={C.cream2}
                icon="file"
                label="View booking history"
                onPress={() =>
                  router.push("/(app)/personal/booking-payment")
                }
              />
              <OptionRow
                iconBg={C.redBg}
                icon="flag"
                label="Report business"
                labelColor={C.red}
                hint="Fraud / No-show"
                onPress={() => setShowReport((v) => !v)}
              />
            </>
          )}

          {type === "group" && (
            <>
              <OptionRow
                iconBg={C.blueBg}
                icon="users"
                label="View members & vote"
                labelColor={C.blue}
                onPress={() =>
                  router.push({
                    pathname: "/(app)/personal/group-members" as any,
                    params: { groupId: groupId ?? "" },
                  })
                }
              />
              <OptionRow
                iconBg={C.greenBg}
                icon="mute"
                label={muted ? "Unmute group" : "Mute group"}
                onPress={() => setMuted((v) => !v)}
              />
              <OptionRow
                iconBg={C.amberMid}
                icon="reviews"
                label="Start vote to remove a member"
                labelColor={C.amberDark}
                onPress={() =>
                  router.push({
                    pathname: "/(app)/personal/group-members" as any,
                    params: { groupId: groupId ?? "" },
                  })
                }
              />
              <OptionRow
                iconBg={C.redBg}
                icon="signout"
                label="Leave this group"
                labelColor={C.red}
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
              borderColor: C.border,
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
                borderBottomColor: C.cream2,
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "700",
                  color: C.muted,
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
                  color: C.navy,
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
                        backgroundColor: sel ? C.coralBg : C.cream2,
                        borderWidth: 1,
                        borderColor: sel ? C.coral : C.border,
                        borderRadius: 20,
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                      }}
                      activeOpacity={0.7}
                    >
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                        <Icon
                          name={REASON_ICON[r] ?? "warning"}
                          size={11}
                          color={sel ? C.coral : C.muted}
                          weight="fill"
                        />
                        <Text
                          style={{
                            fontSize: 10.5,
                            fontFamily: sel ? font.bodyBold : font.bodySemi,
                            color: sel ? C.coral : C.muted,
                          }}
                        >
                          {r}
                        </Text>
                      </View>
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
                borderTopColor: C.cream2,
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  color: C.muted,
                  marginBottom: 6,
                  marginTop: 10,
                }}
              >
                Additional details (optional)
              </Text>
              <TextInput
                value={reportDetails}
                onChangeText={setReportDetails}
                placeholder="Describe what happened…"
                placeholderTextColor={C.muted}
                multiline
                textAlignVertical="top"
                style={{
                  backgroundColor: C.white,
                  borderWidth: 1,
                  borderColor: C.border,
                  borderRadius: radius.md,
                  padding: 11,
                  minHeight: 76,
                  fontSize: 11.5,
                  fontFamily: font.body,
                  color: C.text,
                  lineHeight: 17,
                }}
              />
            </View>

            {/* Submit */}
            <View style={{ padding: 12, paddingTop: 4 }}>
              <TouchableOpacity
                onPress={submitReport}
                disabled={!selectedReason || reporting}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 7,
                  backgroundColor: selectedReason ? C.coral : C.cream2,
                  borderRadius: radius.md,
                  padding: 12,
                  opacity: reporting ? 0.6 : 1,
                }}
                activeOpacity={selectedReason ? 0.85 : 1}
              >
                {reporting ? (
                  <ActivityIndicator size="small" color={t.onAccent} />
                ) : (
                  <Icon name="flag" size={13} color={selectedReason ? t.onAccent : C.muted} weight="fill" />
                )}
                <Text
                  style={{
                    fontSize: 12.5,
                    fontFamily: font.bodyBold,
                    color: selectedReason ? t.onAccent : C.muted,
                  }}
                >
                  {reporting ? "Submitting…" : "Submit report"}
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
            <View style={{ alignSelf: "center", width: 46, height: 46, borderRadius: 23, backgroundColor: C.redBg, alignItems: "center", justifyContent: "center", marginBottom: 10 }}>
              <Icon name="signout" size={21} color={C.red} weight="fill" />
            </View>
            <Text style={{ fontSize: 14, fontWeight: "700", color: C.navy, marginBottom: 6, textAlign: "center" }}>
              Leave {displayName}?
            </Text>
            <Text style={{ fontSize: 12, color: C.muted, marginBottom: 14, lineHeight: 17, textAlign: "center" }}>
              You will lose access to the group chat, shared expenses, and photos.
            </Text>

            {/* Re-join options */}
            <View style={{ backgroundColor: C.lilacBg, borderRadius: 12, padding: 12, marginBottom: 16, gap: 8 }}>
              <Text style={{ fontSize: 11, fontWeight: "700", color: C.lilac, marginBottom: 2 }}>Want to re-join later?</Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: C.lilac, alignItems: "center", justifyContent: "center" }}>
                  <Icon name="bolt" size={12} color="#FFFFFF" weight="fill" />
                </View>
                <Text style={{ fontSize: 11, color: C.navy, flex: 1 }}>
                  <Text style={{ fontWeight: "600" }}>Auto-join</Text> — re-join from Groups tab if your criteria still match
                </Text>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: C.ink, alignItems: "center", justifyContent: "center" }}>
                  <Icon name="lock" size={11} color="#FFFFFF" weight="fill" />
                </View>
                <Text style={{ fontSize: 11, color: C.navy, flex: 1 }}>
                  <Text style={{ fontWeight: "600" }}>Enter Group ID</Text> — ask a member for the group ID and re-join directly
                </Text>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: C.amber, alignItems: "center", justifyContent: "center" }}>
                  <Icon name="handshake" size={12} color="#FFFFFF" weight="fill" />
                </View>
                <Text style={{ fontSize: 11, color: C.navy, flex: 1 }}>
                  <Text style={{ fontWeight: "600" }}>Request to join</Text> — if the group settings change, request and the group votes
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: "row", gap: 10 }}>
              <TouchableOpacity
                onPress={() => setShowLeaveConfirm(false)}
                style={{ flex: 1, padding: 11, borderRadius: 10, backgroundColor: C.cream2, alignItems: "center" }}
              >
                <Text style={{ fontSize: 12, fontWeight: "600", color: C.muted }}>Stay</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setShowLeaveConfirm(false);
                  // dismiss safety-actions + group-chat, landing back on the Groups tab
                  router.dismiss(2);
                }}
                style={{ flex: 1, padding: 11, borderRadius: 10, backgroundColor: C.red, alignItems: "center" }}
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
