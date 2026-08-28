import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useMemo, useState } from "react";
import { ActivityIndicator, Alert, Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useApproveMemberMutation,
  useGetGroupByIdQuery,
  useLeaveGroupMutation,
  useRejectMemberMutation,
  useRemoveGroupMemberMutation,
  useUpdateMemberRoleMutation,
} from "@/store/apiSlice";
import { useAppSelector } from "@/store/hooks";
import { selectCurrentUser } from "@/store/authSlice";
import { Icon } from "@/components/ui/Icon";
import { font } from "@/theme";
import { useFieldColors } from "./tokens";
import CachedImage from "@/components/CachedImage";


const initialsOf = (name?: string) =>
  (name ?? "?").trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "?";

const fmtJoined = (d?: string) => {
  if (!d) return "";
  try {
    return new Date(d).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
  } catch {
    return "";
  }
};

function Avatar({ name, url, idx, ring }: { name?: string; url?: string; idx: number; ring?: boolean }) {
  const C = useFieldColors();
  const AV_PALETTE = [
    { bg: C.coralBg, color: C.coral },
    { bg: C.lilacBg, color: C.lilac },
    { bg: C.blueBg, color: C.blue },
    { bg: C.greenBg, color: C.green },
    { bg: C.amberMid, color: C.amberDark },
  ];
  const pal = AV_PALETTE[idx % AV_PALETTE.length];
  return (
    <View
      style={{
        width: 36, height: 36, borderRadius: 18, backgroundColor: pal.bg,
        alignItems: "center", justifyContent: "center", overflow: "hidden",
        borderWidth: ring ? 2 : 0, borderColor: C.coral,
      }}
    >
      {url ? (
        <CachedImage uri={url} style={{ width: 36, height: 36, borderRadius: 18 }} />
      ) : (
        <Text style={{ fontSize: 12, fontWeight: "700", color: pal.color }}>{initialsOf(name)}</Text>
      )}
    </View>
  );
}

export default function GroupMembersScreen() {
  const C = useFieldColors();

  // Colour-bearing constants live in the component so they follow the
  // active theme (they were module-level literals before).

  const { groupId } = useLocalSearchParams<{ groupId?: string }>();
  const me = useAppSelector(selectCurrentUser);
  const myUserId = me?.id ?? "";

  const { data, isLoading, refetch } = useGetGroupByIdQuery(groupId ?? "", { skip: !groupId });
  const group = data?.data ?? data;

  const [approveMember] = useApproveMemberMutation();
  const [rejectMember] = useRejectMemberMutation();
  const [removeMember] = useRemoveGroupMemberMutation();
  const [updateRole] = useUpdateMemberRoleMutation();
  const [leaveGroup] = useLeaveGroupMutation();

  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [menuFor, setMenuFor] = useState<any | null>(null);
  const [busy, setBusy] = useState(false);

  const allMembers: any[] = Array.isArray(group?.members) ? group.members : [];
  const activeMembers = useMemo(() => allMembers.filter((m) => m.status === "active"), [allMembers]);
  const pendingMembers = useMemo(() => allMembers.filter((m) => m.status === "pending"), [allMembers]);

  const iAmCreator = group?.creatorId === myUserId;
  const myMembership = activeMembers.find((m) => m.userId === myUserId);
  const iAmAdmin = iAmCreator || myMembership?.role === "admin";

  const tags: string[] = Array.isArray(group?.tags) ? group.tags.filter(Boolean) : [];
  const groupName = group?.name ?? "Group";

  const run = async (fn: () => Promise<any>, okMsg?: string) => {
    if (busy) return;
    setBusy(true);
    try {
      await fn();
      refetch();
      if (okMsg) Alert.alert("Done", okMsg);
    } catch (e: any) {
      Alert.alert("Action failed", e?.data?.error ?? e?.data?.message ?? "Please try again.");
    } finally {
      setBusy(false);
      setMenuFor(null);
    }
  };

  const onApprove = (m: any) =>
    run(() => approveMember({ groupId: groupId!, userId: m.userId }).unwrap());
  const onReject = (m: any) =>
    run(() => rejectMember({ groupId: groupId!, userId: m.userId }).unwrap());
  const onRemove = (m: any) => {
    Alert.alert("Remove member", `Remove ${m.user?.name ?? "this member"} from the group?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => run(() => removeMember({ groupId: groupId!, userId: m.userId }).unwrap()) },
    ]);
  };
  const onToggleRole = (m: any) => {
    const nextRole = m.role === "admin" ? "member" : "admin";
    run(() => updateRole({ groupId: groupId!, userId: m.userId, role: nextRole }).unwrap());
  };

  const onLeave = () =>
    run(async () => {
      await leaveGroup(groupId!).unwrap();
      setShowLeaveConfirm(false);
      // dismiss group-members + group-chat, landing back on the Groups tab
      router.dismiss(2);
    });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={C.navy} />
      {/* Header */}
      <View style={{ backgroundColor: C.lilac, paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 10 }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="back" size={17} color="#FFFFFF" weight="bold" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>Group Members</Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.65)" }}>
            {groupName} · {activeMembers.length} members
          </Text>
        </View>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: C.cream }}>
          <ActivityIndicator color={C.lilac} />
        </View>
      ) : (
        <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false}>
          {/* Membership notice */}
          <View style={{ margin: 14, backgroundColor: C.lilacBg, borderWidth: 1, borderColor: C.lilacLight, borderRadius: 12, padding: 10, flexDirection: "row", gap: 8 }}>
            <Icon name={iAmAdmin ? "shield" : "reviews"} size={14} color={C.amberDark} weight="fill" />
            <Text style={{ fontSize: 10, color: C.lilac, lineHeight: 15, flex: 1 }}>
              {iAmAdmin ? (
                <>
                  <Text style={{ fontWeight: "700" }}>You manage this group.</Text> Approve or decline join requests, promote members to admin, and remove members.
                </>
              ) : (
                <>
                  <Text style={{ fontWeight: "700" }}>You&apos;re a member.</Text> Only group admins can approve requests or remove members.
                </>
              )}
            </Text>
          </View>

          {/* Group size notice */}
          <View style={{ marginHorizontal: 14, marginBottom: 10, backgroundColor: C.amberMid, borderWidth: 1, borderColor: "#E8D5A3", borderRadius: 12, padding: 10, flexDirection: "row", gap: 8 }}>
            <Icon name="info" size={14} color={C.sky} weight="fill" />
            <Text style={{ fontSize: 10, color: C.amberDark, lineHeight: 15, flex: 1 }}>
              <Text style={{ fontWeight: "700" }}>Group size: {activeMembers.length} of {group?.maxMembers ?? 10} members.</Text>{" "}
              When the group is full, no new members can join unless an admin increases the max size.
            </Text>
          </View>

          {/* Pending join requests */}
          {pendingMembers.length > 0 && (
            <View style={{ marginHorizontal: 14, marginBottom: 12 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}>
                <Text style={{ fontSize: 12, fontWeight: "700", color: C.navy }}>Join Requests</Text>
                <View style={{ backgroundColor: C.amber, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 2 }}>
                  <Text style={{ fontSize: 9, color: "#fff", fontWeight: "700" }}>{pendingMembers.length}</Text>
                </View>
              </View>
              {pendingMembers.map((req, i) => (
                <View key={req.id} style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 11, flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <Avatar name={req.user?.name} url={req.user?.avatarUrl} idx={i} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 11, fontWeight: "600", color: C.text }}>{req.user?.username || req.user?.name || "Traveler"}</Text>
                    <Text style={{ fontSize: 10, color: C.muted }}>{req.user?.city || "India"}</Text>
                    <Text style={{ fontSize: 9, color: C.muted, marginTop: 2 }}>
                      {iAmAdmin ? "Approve to add them to the group" : "Waiting for an admin to review"}
                    </Text>
                  </View>
                  {iAmAdmin && (
                    <View style={{ gap: 6 }}>
                      <TouchableOpacity disabled={busy} onPress={() => onApprove(req)} style={{ backgroundColor: C.greenBg, borderRadius: 8, padding: 6 }}>
                        <Icon name="check" size={12} color={C.green} weight="bold" />
                      </TouchableOpacity>
                      <TouchableOpacity disabled={busy} onPress={() => onReject(req)} style={{ backgroundColor: C.redBg, borderRadius: 8, padding: 6 }}>
                        <Icon name="close" size={12} color={C.red} weight="bold" />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}

          {/* Members list */}
          <View style={{ marginHorizontal: 14, marginBottom: 12 }}>
            <Text style={{ fontSize: 12, fontWeight: "700", color: C.navy, marginBottom: 8 }}>Members ({activeMembers.length})</Text>
            <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 14, overflow: "hidden" }}>
              {activeMembers.map((m, i) => {
                const isYou = m.userId === myUserId;
                const isCreator = m.userId === group?.creatorId;
                const isAdmin = isCreator || m.role === "admin";
                const canManage = iAmAdmin && !isYou && !isCreator;
                return (
                  <View key={m.id} style={{ flexDirection: "row", alignItems: "center", padding: 11, gap: 10, borderBottomWidth: i < activeMembers.length - 1 ? 1 : 0, borderBottomColor: C.cream2 }}>
                    <Avatar name={m.user?.name} url={m.user?.avatarUrl} idx={i} ring={isCreator} />
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                        <Text style={{ fontSize: 11, fontWeight: "600", color: C.text }}>{m.user?.username || m.user?.name || "Traveler"}</Text>
                        {isCreator ? (
                          <View style={{ backgroundColor: C.coralBg, borderRadius: 6, paddingHorizontal: 5, paddingVertical: 1 }}>
                            <Text style={{ fontSize: 8, fontWeight: "700", color: C.coral }}>OWNER</Text>
                          </View>
                        ) : isAdmin ? (
                          <View style={{ backgroundColor: C.lilacBg, borderRadius: 6, paddingHorizontal: 5, paddingVertical: 1 }}>
                            <Text style={{ fontSize: 8, fontWeight: "700", color: C.lilac }}>ADMIN</Text>
                          </View>
                        ) : null}
                      </View>
                      <Text style={{ fontSize: 10, color: C.muted }}>
                        {(m.user?.city || "India")} · Joined {fmtJoined(m.joinedAt)}
                      </Text>
                    </View>
                    {isYou ? (
                      <View style={{ backgroundColor: C.cream2, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 }}>
                        <Text style={{ fontSize: 9, color: C.muted }}>You</Text>
                      </View>
                    ) : (
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                        <TouchableOpacity
                          onPress={() =>
                            router.push({
                              pathname: "/(app)/personal/p2p-chat" as any,
                              params: { userId: m.userId, name: m.user?.name || m.user?.username || "Traveller" },
                            })
                          }
                          style={{ backgroundColor: C.cream2, borderRadius: 8, padding: 5 }}
                        >
                          <Icon name="chats" size={13} color={C.muted} weight="fill" />
                        </TouchableOpacity>
                        {canManage ? (
                          <TouchableOpacity onPress={() => setMenuFor(m)} style={{ backgroundColor: C.cream2, borderRadius: 8, padding: 5 }}>
                            <Text style={{ fontSize: 10, color: C.muted }}>⋯</Text>
                          </TouchableOpacity>
                        ) : null}
                      </View>
                    )}
                  </View>
                );
              })}
              {activeMembers.length === 0 && (
                <View style={{ padding: 16, alignItems: "center" }}>
                  <Text style={{ fontSize: 11, color: C.muted }}>No members yet.</Text>
                </View>
              )}
            </View>
          </View>

          {/* Group criteria */}
          {tags.length > 0 && (
            <View style={{ marginHorizontal: 14, marginBottom: 8 }}>
              <Text style={{ fontSize: 11, fontWeight: "700", color: C.navy, marginBottom: 6 }}>Group Criteria</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                {tags.map((c) => (
                  <View key={c} style={{ backgroundColor: C.lilacBg, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: C.lilacLight }}>
                    <Text style={{ fontSize: 10, color: C.lilac }}>{c}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Invite + Leave */}
          <View style={{ marginHorizontal: 14, marginBottom: 8, gap: 8, marginTop: 6 }}>
            <TouchableOpacity
              onPress={() => router.push({ pathname: "/(app)/personal/group-invite" as any, params: { groupId } })}
              style={{ backgroundColor: C.lilacBg, borderWidth: 1.5, borderColor: C.lilacLight, borderRadius: 12, padding: 11, alignItems: "center" }}
            >
              <Text style={{ fontSize: 12, fontWeight: "600", color: C.lilac }}>+ Invite Friends</Text>
            </TouchableOpacity>
            {!iAmCreator && (
              <TouchableOpacity onPress={() => setShowLeaveConfirm(true)} style={{ backgroundColor: C.redBg, borderRadius: 12, padding: 11, alignItems: "center" }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Icon name="signout" size={13} color={C.red} weight="fill" />
                  <Text style={{ fontSize: 12.5, fontFamily: font.bodyBold, color: C.red }}>Leave group</Text>
                </View>
              </TouchableOpacity>
            )}
            {iAmCreator && (
              <Text style={{ fontSize: 9, color: C.muted, textAlign: "center" }}>
                You&apos;re the group owner. Transfer ownership by promoting another member, then you can leave.
              </Text>
            )}
          </View>
          <View style={{ height: 20 }} />
        </ScrollView>
      )}

      {/* Per-member admin action sheet */}
      <Modal visible={!!menuFor} transparent animationType="fade" onRequestClose={() => setMenuFor(null)}>
        <TouchableOpacity activeOpacity={1} onPress={() => setMenuFor(null)} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" }}>
          <View style={{ backgroundColor: "#fff", borderTopLeftRadius: 18, borderTopRightRadius: 18, padding: 16, paddingBottom: 28 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: C.navy, marginBottom: 4 }}>
              {menuFor?.user?.username || menuFor?.user?.name}
            </Text>
            <Text style={{ fontSize: 11, color: C.muted, marginBottom: 14 }}>Manage this member</Text>
            <TouchableOpacity disabled={busy} onPress={() => onToggleRole(menuFor)} style={{ paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.cream2 }}>
              <Text style={{ fontSize: 13, color: C.lilac, fontWeight: "600" }}>
                {menuFor?.role === "admin" ? "Demote to member" : "Promote to admin"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity disabled={busy} onPress={() => onRemove(menuFor)} style={{ paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.cream2 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
                <Icon name="signout" size={13} color={C.red} weight="fill" />
                <Text style={{ fontSize: 13, fontFamily: font.bodyBold, color: C.red }}>Remove from group</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setMenuFor(null)} style={{ paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.cream2, alignItems: "center" }}>
              <Text style={{ fontSize: 13, color: C.muted }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Leave group confirmation modal */}
      <Modal visible={showLeaveConfirm} transparent animationType="fade" onRequestClose={() => setShowLeaveConfirm(false)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <View style={{ backgroundColor: "#fff", borderRadius: 18, padding: 20, width: "100%" }}>
            <View style={{ alignSelf: "center", width: 44, height: 44, borderRadius: 22, backgroundColor: C.redBg, alignItems: "center", justifyContent: "center", marginBottom: 10 }}>
              <Icon name="signout" size={20} color={C.red} weight="fill" />
            </View>
            <Text style={{ fontSize: 14, fontWeight: "700", color: C.navy, marginBottom: 6, textAlign: "center" }}>
              Leave {groupName}?
            </Text>
            <Text style={{ fontSize: 12, color: C.muted, marginBottom: 16, lineHeight: 17, textAlign: "center" }}>
              You will lose access to the group chat, shared expenses, and photos. You can re-join later from the Groups tab or with the group ID.
            </Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <TouchableOpacity onPress={() => setShowLeaveConfirm(false)} style={{ flex: 1, padding: 11, borderRadius: 10, backgroundColor: C.cream2, alignItems: "center" }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: C.muted }}>Stay</Text>
              </TouchableOpacity>
              <TouchableOpacity disabled={busy} onPress={onLeave} style={{ flex: 1, padding: 11, borderRadius: 10, backgroundColor: C.red, alignItems: "center" }}>
                <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>Leave Group</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
