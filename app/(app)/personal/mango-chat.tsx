import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useGetAIChatHistoryQuery, useSendToMangoMutation } from "@/store/apiSlice";
import { ChatHeader, MessageIn, TypingDots } from "@/components/ui/chat";
import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { font, radius, space, useTheme } from "@/theme";
import { useFieldColors } from "./tokens";

// ── Navigation map: screen key → Expo Router path ────────────────────────────
const NAV_MAP: Record<string, string> = {
  home:             "/(app)/(personal-tabs)/home",
  plan:             "/(app)/(personal-tabs)/plan",
  groups:           "/(app)/(personal-tabs)/groups",
  profile:          "/(app)/(personal-tabs)/profile",
  notifications:    "/(app)/personal/notifications",
  "search-discover":"/(app)/personal/search-discover",
  "group-discovery":"/(app)/personal/group-discovery",
  "mango-packing":  "/(app)/personal/mango-packing",
};

const QUICK_CHIPS: { icon: IconName; label: string }[] = [
  { icon: "map", label: "Build itinerary" },
  { icon: "groups", label: "Find a group" },
  { icon: "hotel", label: "Find hotels" },
  { icon: "bags", label: "Packing list" },
  { icon: "certificate", label: "Permit info" },
  { icon: "money", label: "Budget plan" },
  { icon: "sun", label: "Best season" },
];

// ── Local message shape (display layer) ──────────────────────────────────────
type LocalMsg = {
  id: string;
  from: "mango" | "user";
  text: string;
  time: string;
  list?: string[];
  navButton?: { label: string; screen: string };
  msgType?: string; // normal | itinerary | out_of_scope | navigation
};

function fmtTime(iso: string) {
  if (!iso) return "Now";
  const d = new Date(iso);
  return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

function apiTurnToLocal(turn: any): LocalMsg {
  if (turn.role === "user") {
    return { id: turn.id, from: "user", text: turn.content, time: fmtTime(turn.createdAt) };
  }
  const p = turn.parsedResponse;
  return {
    id: turn.id,
    from: "mango",
    text: p?.text ?? turn.content,
    time: fmtTime(turn.createdAt),
    list: p?.list,
    navButton: p?.navSuggestion
      ? { label: p.navSuggestion.label, screen: NAV_MAP[p.navSuggestion.screen] ?? p.navSuggestion.screen }
      : undefined,
    msgType: p?.type ?? "normal",
  };
}

// ── Typing indicator ──────────────────────────────────────────────────────────


// ── Single message bubble ─────────────────────────────────────────────────────
function MessageBubble({ msg }: { msg: LocalMsg }) {
  const C = useFieldColors();
  const { t } = useTheme();
  const isOutOfScope = msg.msgType === "out_of_scope";

  if (msg.from === "user") {
    return (
      <MessageIn mine>
        <View style={{ alignItems: "flex-end", marginBottom: 8 }}>
          <View
            style={{
              maxWidth: "80%", backgroundColor: C.coral,
              borderRadius: radius.lg, borderBottomRightRadius: 4,
              paddingHorizontal: 11, paddingVertical: 9,
            }}
          >
            <Text style={{ fontSize: 12.5, lineHeight: 18, fontFamily: font.body, color: t.onAccent }}>
              {msg.text}
            </Text>
            <Text
              style={{
                fontSize: 8.5, fontFamily: font.bodyMedium, marginTop: 4,
                color: "rgba(255,255,255,0.72)", alignSelf: "flex-end",
              }}
            >
              {msg.time}
            </Text>
          </View>
        </View>
      </MessageIn>
    );
  }

  return (
    <MessageIn mine={false}>
      <View style={{ alignItems: "flex-start", marginBottom: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 7, maxWidth: "90%" }}>
          <View
            style={{
              width: 24, height: 24, borderRadius: 12, backgroundColor: C.coral,
              alignItems: "center", justifyContent: "center", marginBottom: 4,
            }}
          >
            <Icon name="sparkle" size={13} color={t.onAccent} weight="fill" />
          </View>
          <View
            style={{
              flex: 1,
              backgroundColor: isOutOfScope ? C.coralBg : C.white,
              borderWidth: 1, borderColor: isOutOfScope ? C.coralLight : C.border,
              borderRadius: radius.lg, borderBottomLeftRadius: 4,
              paddingHorizontal: 11, paddingVertical: 9,
            }}
          >
            <Text
              style={{
                fontSize: 9.5, fontFamily: font.bodyBold, letterSpacing: 1.1,
                textTransform: "uppercase", color: C.coralDark, marginBottom: 4,
              }}
            >
              Mango
            </Text>
            <Text
              style={{
                fontSize: 12.5, lineHeight: 18, fontFamily: font.body,
                color: isOutOfScope ? C.muted : C.text,
              }}
            >
              {msg.text}
            </Text>

            {/* List items (packing list, itinerary days, tips) */}
            {msg.list && msg.list.length > 0 && (
              <View style={{ marginTop: 9, gap: 6 }}>
                {msg.list.map((item, idx) => (
                  <View key={idx} style={{ flexDirection: "row", alignItems: "flex-start", gap: 7 }}>
                    <View
                      style={{
                        width: 15, height: 15, borderRadius: 4, marginTop: 1.5, flexShrink: 0,
                        backgroundColor: C.greenBg, borderWidth: 1, borderColor: C.green,
                        alignItems: "center", justifyContent: "center",
                      }}
                    >
                      <Icon name="check" size={9} color={C.green} weight="bold" />
                    </View>
                    <Text style={{ flex: 1, fontSize: 11.5, lineHeight: 17, fontFamily: font.body, color: C.text }}>
                      {item}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {/* Navigation CTA */}
            {msg.navButton && (
              <PressableScale
                onPress={() => router.push(msg.navButton!.screen as any)}
                style={{
                  marginTop: 11, alignSelf: "flex-start",
                  flexDirection: "row", alignItems: "center", gap: 6,
                  backgroundColor: C.coralBg, borderWidth: 1, borderColor: C.coralLight,
                  borderRadius: radius.pill, paddingHorizontal: 13, paddingVertical: 8,
                }}
              >
                <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: C.coralDark }}>
                  {msg.navButton.label}
                </Text>
                <Icon name="forward" size={12} color={C.coralDark} weight="bold" />
              </PressableScale>
            )}

            <Text style={{ fontSize: 8.5, fontFamily: font.bodyMedium, color: t.faint, marginTop: 5 }}>
              {msg.time}
            </Text>
          </View>
        </View>
      </View>
    </MessageIn>
  );
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function MangoChatScreen() {
  const C = useFieldColors();
  const { t } = useTheme();

  function TypingBubble() {
    return (
      <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 7, maxWidth: "90%", marginBottom: 8 }}>
        <View
          style={{
            width: 24, height: 24, borderRadius: 12, backgroundColor: C.coral,
            alignItems: "center", justifyContent: "center", marginBottom: 4,
          }}
        >
          <Icon name="sparkle" size={13} color={t.onAccent} weight="fill" />
        </View>
        <View
          style={{
            backgroundColor: C.white, borderWidth: 1, borderColor: C.border,
            borderRadius: radius.lg, borderBottomLeftRadius: 4,
            paddingHorizontal: 12, paddingVertical: 11,
          }}
        >
          <TypingDots tone={C.coral} />
        </View>
      </View>
    );
  }

  const [messages, setMessages] = useState<LocalMsg[]>([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const { data: historyData, isLoading: historyLoading } = useGetAIChatHistoryQuery();
  const [sendToMango, { isLoading: isSending }] = useSendToMangoMutation();

  // Load history from backend on mount
  useEffect(() => {
    const turns: any[] = historyData?.data ?? [];
    if (turns.length > 0) {
      setMessages(turns.map(apiTurnToLocal));
    } else if (!historyLoading && turns.length === 0) {
      // First-time greeting
      setMessages([{
        id: "welcome",
        from: "mango",
        text: "Hey there! I'm Mango — your AI travel guide for India. Ask me anything about planning trips, finding hotels, packing lists, permits, or group travel. What's your next adventure?",
        time: fmtTime(new Date().toISOString()),
        msgType: "normal",
      }]);
    }
  }, [historyData, historyLoading]);

  // Auto-scroll to bottom when messages or typing indicator change
  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
  }, [messages.length, isTyping]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isSending || isTyping) return;

    const optimisticUser: LocalMsg = {
      id: `u_${Date.now()}`,
      from: "user",
      text: trimmed,
      time: fmtTime(new Date().toISOString()),
    };
    setMessages((prev) => [...prev, optimisticUser]);
    setInputText("");
    setIsTyping(true);

    try {
      const result = await sendToMango({ message: trimmed }).unwrap();
      const { aiMessage } = result.data ?? {};
      if (aiMessage) {
        setMessages((prev) => {
          // Replace the optimistic user message with the server-confirmed one
          const serverUser: LocalMsg = {
            id: result.data.userMessage?.id ?? optimisticUser.id,
            from: "user",
            text: trimmed,
            time: fmtTime(result.data.userMessage?.createdAt),
          };
          // Keep everything before the optimistic msg, then add confirmed user + AI
          const withoutOptimistic = prev.filter((m) => m.id !== optimisticUser.id);
          return [...withoutOptimistic, serverUser, apiTurnToLocal(aiMessage)];
        });
      }
    } catch {
      // Revert the optimistic message and show an error from Mango
      setMessages((prev) => {
        const without = prev.filter((m) => m.id !== optimisticUser.id);
        const errMsg: LocalMsg = {
          id: `err_${Date.now()}`,
          from: "mango",
          text: "Oops, I couldn't connect right now. Check your network and try again!",
          time: fmtTime(new Date().toISOString()),
          msgType: "normal",
        };
        return [...without, errMsg];
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleChip = (chip: string) => sendMessage(chip);
  const handleSend = () => sendMessage(inputText);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />
      <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.cream }} behavior={Platform.OS === "ios" ? "padding" : "height"}>

        <ChatHeader
          title="Mango"
          sub={isTyping ? "Typing…" : "Your AI travel buddy"}
          icon="sparkle"
        />

        {/* What Mango is for — a quiet note, not a banner */}
        <View
          style={{
            flexDirection: "row", gap: 8, alignItems: "flex-start",
            marginHorizontal: space.lg, marginTop: 10,
            backgroundColor: C.white, borderRadius: radius.lg,
            borderWidth: 1, borderColor: C.border,
            borderLeftWidth: 3, borderLeftColor: C.coral,
            paddingHorizontal: 11, paddingVertical: 9,
          }}
        >
          <Icon name="bulb" size={14} color={C.coral} weight="fill" />
          <Text style={{ flex: 1, fontSize: 10.5, lineHeight: 16, fontFamily: font.bodyMedium, color: C.muted }}>
            Mango can <Text style={{ fontFamily: font.bodyBold, color: C.text }}>plan itineraries</Text>, suggest{" "}
            <Text style={{ fontFamily: font.bodyBold, color: C.text }}>hotels &amp; guides</Text>, and{" "}
            <Text style={{ fontFamily: font.bodyBold, color: C.text }}>navigate</Text> within the app — all for India travel.
          </Text>
        </View>

        {/* ── Messages ── */}
        {historyLoading && messages.length === 0 ? (
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: C.cream }}>
            <ActivityIndicator color={C.coral} />
          </View>
        ) : (
          <ScrollView
            ref={scrollRef}
            style={{ flex: 1, backgroundColor: C.cream }}
            contentContainerStyle={{ padding: 12 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {messages.map((msg) => <MessageBubble key={msg.id} msg={msg} />)}
            {isTyping && <TypingBubble />}
          </ScrollView>
        )}

        {/* ── Quick chips ── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 10, gap: 6, paddingVertical: 8, alignItems: "center" }}
          style={{ backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.border, maxHeight: 44 }}
          keyboardShouldPersistTaps="always"
        >
          {QUICK_CHIPS.map((chip) => (
            <TouchableOpacity
              key={chip.label}
              onPress={() => handleChip(chip.label)}
              disabled={isSending || isTyping}
              activeOpacity={0.75}
              style={{
                flexDirection: "row", alignItems: "center", gap: 5,
                paddingHorizontal: 11, paddingVertical: 6, borderRadius: radius.pill,
                backgroundColor: C.cream, borderWidth: 1, borderColor: C.border,
                opacity: isSending || isTyping ? 0.5 : 1,
              }}
            >
              <Icon name={chip.icon} size={11} color={C.coralDark} weight="fill" />
              <Text style={{ fontSize: 10.5, fontFamily: font.bodySemi, color: C.text }}>{chip.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* ── Input row ── */}
        <View
          style={{
            flexDirection: "row", alignItems: "center", gap: 8,
            paddingHorizontal: 10, paddingVertical: 8,
            backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.border,
          }}
        >
          <TextInput
            placeholder="Ask Mango anything…"
            placeholderTextColor={t.faint}
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={handleSend}
            returnKeyType="send"
            editable={!isSending && !isTyping}
            style={{
              flex: 1, backgroundColor: C.cream, borderRadius: radius.pill,
              borderWidth: 1, borderColor: C.border,
              paddingHorizontal: 14, paddingVertical: 9,
              fontSize: 12.5, fontFamily: font.body, color: C.text,
            }}
          />
          <PressableScale
            onPress={handleSend}
            disabled={isSending || isTyping || !inputText.trim()}
            style={{
              width: 36, height: 36, borderRadius: 18,
              backgroundColor: inputText.trim() && !isSending && !isTyping ? C.coral : C.cream2,
              alignItems: "center", justifyContent: "center",
            }}
          >
            {isSending || isTyping ? (
              <ActivityIndicator size="small" color={C.coral} />
            ) : (
              <Icon
                name="send"
                size={16}
                color={inputText.trim() ? t.onAccent : t.faint}
                weight="fill"
              />
            )}
          </PressableScale>
        </View>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
