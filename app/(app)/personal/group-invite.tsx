import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { Clipboard, ScrollView, Share, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useGetGroupByIdQuery } from "@/store/apiSlice";
import { Icon, IconName } from "@/components/ui/Icon";
import { font } from "@/theme";
import { useFieldColors } from "./tokens";

export default function GroupInviteScreen() {
  const C = useFieldColors();
  const params = useLocalSearchParams<{ groupId?: string; code?: string; name?: string }>();
  const { data } = useGetGroupByIdQuery(params.groupId ?? "", { skip: !params.groupId });
  const group = data?.data ?? data;

  const groupCode = group?.code ?? params.code ?? "MNL-7X4Q";
  const groupName = group?.name ?? params.name ?? "Manali Explorers";
  const inviteLink = `https://gst.app/join?code=${groupCode}`;

  // "+ Invite" had no handler at all. There is no invite endpoint, so it sends
  // the same code/link this screen already shares, addressed to that person,
  // and remembers who has been asked.
  const [invited, setInvited] = React.useState<Record<string, boolean>>({});
  const isInvited = (f: { name: string; invited: boolean }) => f.invited || !!invited[f.name];

  const inviteFriend = async (name: string) => {
    try {
      await Share.share({
        message: `Hey @${name} — join my travel group "${groupName}" on Get Set Travel! Enter code ${groupCode} or tap ${inviteLink}`,
        title: `Invite ${name} to ${groupName}`,
      });
      setInvited((p) => ({ ...p, [name]: true }));
    } catch {}
  };

  const handleInviteAction = async (btn: string) => {
    if (btn.includes("Copy Code")) {
      Clipboard.setString(groupCode);
    } else if (btn.includes("Copy Link")) {
      Clipboard.setString(inviteLink);
    } else {
      try {
        await Share.share({
          message: `Join my travel group "${groupName}" on Get Set Travel! Enter code ${groupCode} or tap ${inviteLink}`,
          title: `Join ${groupName} on GST`,
        });
      } catch {}
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={C.lilac} />
      <View
        style={{
          backgroundColor: C.lilac,
          paddingHorizontal: 16,
          paddingVertical: 12,
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
        }}
      >
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="back" size={17} color="#FFFFFF" weight="bold" />
        </TouchableOpacity>
        <View>
          <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>
            Invite to Group
          </Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.65)" }}>
            {groupName}
          </Text>
        </View>
      </View>
      <ScrollView
        style={{ flex: 1, backgroundColor: C.cream }}
        showsVerticalScrollIndicator={false}
      >
        {/* Group ID card */}
        <View
          style={{
            margin: 14,
            backgroundColor: C.ink,
            borderRadius: 14,
            padding: 14,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontSize: 10,
              color: "rgba(255,255,255,0.5)",
              marginBottom: 6,
            }}
          >
            Group ID
          </Text>
          <Text
            style={{
              fontSize: 28,
              fontWeight: "900",
              color: C.amber,
              letterSpacing: 4,
              marginBottom: 6,
            }}
          >
            {groupCode}
          </Text>
          <Text
            style={{
              fontSize: 10,
              color: "rgba(255,255,255,0.6)",
              textAlign: "center",
              marginBottom: 12,
            }}
          >
            Share this code — others can enter it to send a join request
          </Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {([["copy", "Copy Code"], ["link", "Copy Link"], ["send", "Share"]] as [IconName, string][]).map(([icon, btn]) => (
              <TouchableOpacity
                key={btn}
                onPress={() => handleInviteAction(btn)}
                style={{
                  flex: 1,
                  backgroundColor: "rgba(255,255,255,0.15)",
                  borderRadius: 8,
                  padding: 8,
                  alignItems: "center",
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                  <Icon name={icon} size={11} color="#FFFFFF" weight="fill" />
                  <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: "#FFFFFF" }}>
                    {btn}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        {/* Share channels */}
        <View style={{ marginHorizontal: 14, marginBottom: 14 }}>
          <Text
            style={{
              fontSize: 11,
              fontWeight: "700",
              color: C.navy,
              marginBottom: 10,
            }}
          >
            Share via
          </Text>
          <View
            style={{ flexDirection: "row", justifyContent: "center", gap: 16 }}
          >
            {([
              ["chats", "WhatsApp"],
              ["send", "Telegram"],
              ["camera", "Instagram"],
              ["send", "Other"],
            ] as [IconName, string][]).map(([icon, label]) => (
              <View key={label} style={{ alignItems: "center", gap: 4 }}>
                <View
                  style={{
                    width: 48,
                    height: 48,
                    backgroundColor: C.cream2,
                    borderRadius: 14,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon name={icon} size={22} color={C.muted} weight="fill" />
                </View>
                <Text style={{ fontSize: 9, color: C.muted }}>{label}</Text>
              </View>
            ))}
          </View>
        </View>
        {/* Add from followers */}
        <View style={{ marginHorizontal: 14, marginBottom: 14 }}>
          <Text
            style={{
              fontSize: 11,
              fontWeight: "700",
              color: C.navy,
              marginBottom: 8,
            }}
          >
            Add from your followers
          </Text>
          <View
            style={{
              backgroundColor: C.cream2,
              borderRadius: 20,
              padding: 9,
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              marginBottom: 10,
            }}
          >
            <Icon name="search" size={13} color={C.muted} weight="bold" />
            <Text style={{ fontSize: 11, color: "#B8AFA6" }}>
              Search followers…
            </Text>
          </View>
          {[
            {
              initials: "RS",
              bg: C.lilacBg,
              color: C.lilac,
              name: "rohan_adventures",
              sub: "Delhi · Adventure · Mutual follower",
              invited: false,
            },
            {
              initials: "NK",
              bg: C.coralBg,
              color: C.coral,
              name: "neha_k_travels",
              sub: "Mumbai · Beach · Following",
              invited: false,
            },
            {
              initials: "KP",
              bg: C.greenBg,
              color: C.green,
              name: "karan.peaks",
              sub: "Bangalore · Nature · Follower",
              invited: true,
            },
          ].map((f) => (
            <View
              key={f.name}
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "#fff",
                borderWidth: 1.5,
                borderColor: C.border,
                borderRadius: 12,
                padding: 10,
                gap: 10,
                marginBottom: 8,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: f.bg,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{ fontSize: 12, fontWeight: "700", color: f.color }}
                >
                  {f.initials}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{ fontSize: 11, fontWeight: "600", color: C.text }}
                >
                  {f.name}
                </Text>
                <Text style={{ fontSize: 10, color: C.muted }}>{f.sub}</Text>
              </View>
              <TouchableOpacity
                disabled={isInvited(f)}
                onPress={() => inviteFriend(f.name)}
                style={{
                  backgroundColor: isInvited(f) ? C.cream2 : C.greenBg,
                  borderRadius: 8,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                }}
              >
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: "600",
                    color: isInvited(f) ? C.muted : C.green,
                  }}
                >
                  {isInvited(f) ? "Invited" : "+ Invite"}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
        <View
          style={{
            marginHorizontal: 14,
            marginBottom: 20,
            backgroundColor: C.lilacBg,
            borderWidth: 1,
            borderColor: C.lilacLight,
            borderRadius: 10,
            padding: 10,
            flexDirection: "row",
            gap: 8,
          }}
        >
          <Icon name="info" size={14} color={C.lilac} weight="fill" />
          <Text
            style={{ fontSize: 10, color: C.lilac, lineHeight: 15, flex: 1 }}
          >
            Only users who meet the group criteria (Co-ed · 25–35 · Adventure)
            will be allowed to join.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
