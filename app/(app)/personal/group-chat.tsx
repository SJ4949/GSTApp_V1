import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useGetGroupByIdQuery,
  useGetGroupMessagesQuery,
  useSendGroupMessageMutation,
  useGetGroupExpensesQuery,
  useLeaveGroupMutation,
} from "../../../store/apiSlice";
import { useAppSelector } from "../../../store/hooks";
import { useFieldColors } from "./tokens";
import { AttachmentSheet, ChatHeader, QuickChips } from "@/components/ui/chat";
import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { font, radius, space, useTheme } from "@/theme";

// ── helpers ────────────────────────────────────────────────────────────────────
function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
}

function initials(name: string): string {
  return (name ?? "?")
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}



// ── Expenses sub-view ──────────────────────────────────────────────────────────
function ExpensesView({ groupId, myUserId }: { groupId: string; myUserId: string }) {
  const C = useFieldColors();
  const { data, isLoading } = useGetGroupExpensesQuery(groupId);
  const expenses: any[] = data?.data?.expenses ?? data?.data ?? [];

  const total = expenses.reduce((sum: number, e: any) => sum + (e.amount ?? 0), 0);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator color={C.lilac} />
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false}>
      {/* Total */}
      <View style={{ margin: 14, backgroundColor: C.ink, borderRadius: 14, padding: 14 }}>
        <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", marginBottom: 4 }}>Total group spend</Text>
        <Text style={{ fontSize: 24, fontWeight: "800", color: "#fff" }}>
          ₹{total.toLocaleString("en-IN")}
        </Text>
        {expenses.length > 0 && (
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", marginTop: 2 }}>
            {expenses.length} expense{expenses.length !== 1 ? "s" : ""}
          </Text>
        )}
      </View>

      {/* Expense log */}
      <View style={{ marginHorizontal: 14, marginBottom: 16 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}>
          <Text style={{ fontSize: 12, fontWeight: "700", color: C.navy }}>Expenses</Text>
          <TouchableOpacity onPress={() => router.push({ pathname: "/(app)/personal/group-expenses" as any, params: { groupId } })}>
            <Text style={{ fontSize: 11, color: C.coral, fontWeight: "600" }}>+ Add</Text>
          </TouchableOpacity>
        </View>

        {expenses.length === 0 ? (
          <View style={{ alignItems: "center", paddingTop: 32 }}>
            <Icon name="money" size={26} color={C.muted} />
            <Text style={{ fontSize: 12, color: C.muted, textAlign: "center" }}>
              No expenses yet. Add the first one!
            </Text>
          </View>
        ) : (
          expenses.map((ex: any, idx: number) => {
            const paidByMe = ex.paidBy === myUserId;
            const cats: Record<string, IconName> = {
              accommodation: "homestay",
              food: "restaurant",
              transport: "taxi_driver",
              activity: "adventure_activity",
              other: "money",
            };
            const catIcon: IconName = cats[ex.category] ?? "money";
            return (
              <View key={ex.id ?? idx}
                style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 10,
                  flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <View
                  style={{
                    width: 36, height: 36, borderRadius: radius.sm, backgroundColor: C.coralBg,
                    alignItems: "center", justifyContent: "center",
                  }}
                >
                  <Icon name={catIcon} size={18} color={C.coral} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 11, fontWeight: "600", color: C.text }}>{ex.title}</Text>
                  <Text style={{ fontSize: 9, color: C.muted }}>
                    {paidByMe ? "You paid" : "Someone paid"} · {ex.category ?? "expense"} ·{" "}
                    {ex.createdAt ? new Date(ex.createdAt).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : ""}
                  </Text>
                </View>
                <Text style={{ fontSize: 12, fontWeight: "700", color: C.text }}>
                  ₹{Number(ex.amount).toLocaleString("en-IN")}
                </Text>
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

// ── Main screen ────────────────────────────────────────────────────────────────
export default function GroupChatScreen() {
  const C = useFieldColors();
  const { t } = useTheme();
  function avatarColors(idx: number) {
    return { bg: AVATAR_BG[idx % AVATAR_BG.length], fg: AVATAR_FG[idx % AVATAR_FG.length] };
  }


  // Colour-bearing constants live in the component so they follow the
  // active theme (they were module-level literals before).
  const AVATAR_BG = [C.blueBg, C.greenBg, C.lilacBg, C.coralBg, C.amberMid, C.tealBg];
  const AVATAR_FG = [C.blue,   C.green,   C.lilac,   C.coral,   C.amberDark, C.teal];

  const { groupId, groupName: nameParam } = useLocalSearchParams<{ groupId?: string; groupName?: string }>();
  const myUserId: string = useAppSelector((s: any) => s.auth?.user?.id ?? "");

  const [subView, setSubView] = useState<"chat" | "expenses">("chat");
  const [inputText, setInputText] = useState("");
  const [attachVisible, setAttachVisible] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const { data: groupData } = useGetGroupByIdQuery(groupId!, { skip: !groupId });
  const { data: messagesData, refetch } = useGetGroupMessagesQuery(
    groupId!,
    { skip: !groupId, pollingInterval: 4000 }
  );
  const [sendGroupMessage, { isLoading: isSending }] = useSendGroupMessageMutation();
  const [leaveGroup] = useLeaveGroupMutation();

  const group = groupData?.data ?? groupData;
  const groupName = nameParam ?? group?.name ?? "Group";
  const memberCount: number = (group?.members ?? []).filter((m: any) => m.status === "active").length;
  // Backend paginates group messages under data.items.
  const messages: any[] = messagesData?.data?.items ?? messagesData?.data?.messages ?? [];

  // Build a stable color map for member initials
  const memberColorMap = useRef<Record<string, number>>({});
  const getColorIdx = (userId: string) => {
    if (memberColorMap.current[userId] === undefined) {
      memberColorMap.current[userId] = Object.keys(memberColorMap.current).length;
    }
    return memberColorMap.current[userId];
  };

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages.length]);

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text || !groupId) return;
    setInputText("");
    try {
      await sendGroupMessage({ groupId, content: text }).unwrap();
      refetch();
    } catch {
      Alert.alert("Error", "Could not send message. Please try again.");
      setInputText(text);
    }
  };

  const handleLeave = () => {
    Alert.alert(
      "Leave Group",
      `Are you sure you want to leave "${groupName}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Leave", style: "destructive",
          onPress: async () => {
            try {
              await leaveGroup(groupId!).unwrap();
              router.back();
            } catch {
              Alert.alert("Error", "Could not leave group. Please try again.");
            }
          },
        },
      ]
    );
  };

  if (!groupId) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top"]}>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 24 }}>
          <Icon name="warning" size={28} color={C.muted} weight="fill" />
          <Text style={{ fontSize: 13, color: C.muted, textAlign: "center" }}>
            No group selected. Go back and open a group from the Groups tab.
          </Text>
          <TouchableOpacity onPress={() => router.back()}
            style={{ marginTop: 16, backgroundColor: C.lilac, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 10 }}>
            <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={C.lilac} />

      {/* Header */}
      <ChatHeader
        title={groupName}
        sub={`${memberCount > 0 ? `${memberCount} member${memberCount !== 1 ? "s" : ""}` : "Group"}${
          group?.destination ?? group?.coverDest ? ` · ${group?.destination ?? group?.coverDest}` : ""
        }`}
        icon="groups"
        actions={[
          {
            icon: "users",
            onPress: () => router.push({ pathname: "/(app)/personal/group-members" as any, params: { groupId } }),
          },
          { icon: "signout", onPress: handleLeave },
        ]}
      />

      {/* Where in the group you are */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0, backgroundColor: C.cream }}
        contentContainerStyle={{ paddingHorizontal: space.lg, paddingVertical: 9, gap: 6 }}
      >
        {([
          ["chat", "Chat", "chats"],
          ["expenses", "Expenses", "money"],
        ] as const).map(([key, label, icon]) => {
          const on = subView === key;
          return (
            <TouchableOpacity
              key={key}
              activeOpacity={0.8}
              onPress={() => setSubView(key)}
              style={{
                flexDirection: "row", alignItems: "center", gap: 5,
                paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill,
                backgroundColor: on ? C.coralBg : C.white,
                borderWidth: 1, borderColor: on ? C.coral : C.border,
              }}
            >
              <Icon name={icon as IconName} size={11} color={on ? C.coralDark : C.muted} weight="fill" />
              <Text
                style={{
                  fontSize: 10.5,
                  fontFamily: on ? font.bodyBold : font.bodySemi,
                  color: on ? C.coralDark : C.muted,
                }}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
        {([
          ["Members", "users", "/(app)/personal/group-members"],
          ["Photos", "camera", "/(app)/personal/group-photos"],
        ] as const).map(([label, icon, path]) => (
          <TouchableOpacity
            key={label}
            activeOpacity={0.8}
            onPress={() => router.push({ pathname: path as any, params: { groupId } })}
            style={{
              flexDirection: "row", alignItems: "center", gap: 5,
              paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill,
              backgroundColor: C.white, borderWidth: 1, borderColor: C.border,
            }}
          >
            <Icon name={icon as IconName} size={11} color={C.muted} weight="fill" />
            <Text style={{ fontSize: 10.5, fontFamily: font.bodySemi, color: C.muted }}>{label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {subView === "expenses" ? (
        <ExpensesView groupId={groupId} myUserId={myUserId} />
      ) : (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
          {/* Messages */}
          <ScrollView ref={scrollRef} style={{ flex: 1, backgroundColor: C.cream }}
            contentContainerStyle={{ padding: 12, gap: 8 }}
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}>

            {messages.length === 0 ? (
              <View style={{ alignItems: "center", paddingTop: 48 }}>
                <Icon name="chats" size={28} color={C.muted} />
                <Text style={{ fontSize: 13, fontWeight: "600", color: C.navy, marginBottom: 4 }}>
                  Start the conversation!
                </Text>
                <Text style={{ fontSize: 11, color: C.muted, textAlign: "center" }}>
                  Be the first to say something to the group.
                </Text>
              </View>
            ) : (
              messages.map((msg: any) => {
                const isMe = msg.senderId === myUserId;
                const senderName: string = msg.sender?.name ?? "Member";
                const colorIdx = getColorIdx(msg.senderId ?? "?");
                const { bg, fg } = avatarColors(colorIdx);
                const inits = initials(senderName);
                const time = msg.createdAt ? formatTime(msg.createdAt) : "";

                return (
                  <View key={msg.id} style={{ flexDirection: isMe ? "row-reverse" : "row", gap: 8, alignItems: "flex-end", marginBottom: 2 }}>
                    {!isMe && (
                      <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: bg, alignItems: "center", justifyContent: "center" }}>
                        <Text style={{ fontSize: 10, fontWeight: "700", color: fg }}>{inits}</Text>
                      </View>
                    )}
                    <View style={{ maxWidth: "72%" }}>
                      {!isMe && (
                        <Text style={{ fontSize: 9, fontWeight: "600", color: C.lilac, marginBottom: 3 }}>
                          {senderName}
                        </Text>
                      )}
                      <View style={{ backgroundColor: isMe ? C.lilac : "#fff", borderRadius: 14,
                        borderBottomRightRadius: isMe ? 4 : 14, borderBottomLeftRadius: isMe ? 14 : 4,
                        padding: 10, borderWidth: isMe ? 0 : 1.5, borderColor: C.border }}>
                        <Text style={{ fontSize: 11, color: isMe ? "#fff" : C.text, lineHeight: 16 }}>
                          {msg.content}
                        </Text>
                        {time ? (
                          <Text style={{ fontSize: 8, color: isMe ? "rgba(255,255,255,0.6)" : C.muted, marginTop: 3 }}>
                            {time}
                          </Text>
                        ) : null}
                      </View>
                    </View>
                  </View>
                );
              })
            )}
            <View style={{ height: 10 }} />
          </ScrollView>

          {/* Quick actions */}
          <QuickChips
            chips={[
              { icon: "map", label: "Itinerary", onPress: () => Alert.alert("Coming soon", "Sharing an itinerary here is coming soon.") },
              { icon: "mappin", label: "Location", onPress: () => Alert.alert("Coming soon", "Sharing your location here is coming soon.") },
              { icon: "money", label: "Add expense", onPress: () => setSubView("expenses") },
              { icon: "events", label: "Start poll", onPress: () => Alert.alert("Coming soon", "Polls are coming soon.") },
            ]}
          />

          {/* Input */}
          <View
            style={{
              flexDirection: "row", alignItems: "center", gap: 8,
              paddingHorizontal: 10, paddingVertical: 8,
              borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.white,
            }}
          >
            <TouchableOpacity
              onPress={() => setAttachVisible(true)}
              activeOpacity={0.75}
              style={{
                width: 36, height: 36, borderRadius: 18, backgroundColor: C.cream2,
                alignItems: "center", justifyContent: "center",
              }}
            >
              <Icon name="attach" size={17} color={C.muted} />
            </TouchableOpacity>
            <TextInput
              placeholder="Message group…"
              placeholderTextColor={t.faint}
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={handleSend}
              returnKeyType="send"
              style={{
                flex: 1, backgroundColor: C.cream, borderRadius: radius.pill,
                borderWidth: 1, borderColor: C.border,
                paddingHorizontal: 14, paddingVertical: 9,
                fontSize: 12.5, fontFamily: font.body, color: C.text,
              }}
            />
            <PressableScale
              onPress={handleSend}
              disabled={isSending || !inputText.trim()}
              style={{
                width: 36, height: 36, borderRadius: 18,
                backgroundColor: inputText.trim() && !isSending ? C.coral : C.cream2,
                alignItems: "center", justifyContent: "center",
              }}
            >
              {isSending ? (
                <ActivityIndicator size="small" color={C.coral} />
              ) : (
                <Icon name="send" size={16} color={inputText.trim() ? t.onAccent : t.faint} weight="fill" />
              )}
            </PressableScale>
          </View>
          <AttachmentSheet
            visible={attachVisible}
            onClose={() => setAttachVisible(false)}
            onPick={(label) => Alert.alert(label, `${label} coming soon`)}
          />
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}
