// Traveller-to-traveller (direct) chat, wired to the /direct API. The peer is
// identified by the `userId` route param; `name` is an optional display hint.

import { ChatBubble, ChatHeader, Composer, SystemNote } from "@/components/ui/chat";
import {
  useGetDirectMessagesQuery,
  useSendDirectMessageMutation,
} from "@/store/apiSlice";
import { selectCurrentUser } from "@/store/authSlice";
import { useAppSelector } from "@/store/hooks";
import { useLocalSearchParams, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFieldColors } from "./tokens";

function initialsOf(name: string) {
  return (name || "")
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?";
}

function fmtTime(dateStr?: string) {
  if (!dateStr || dateStr.startsWith("0001")) return "";
  const d = new Date(dateStr);
  return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

export default function P2PChatScreen() {
  const C = useFieldColors();
  const params = useLocalSearchParams<{ userId?: string; name?: string }>();
  const peerId = typeof params.userId === "string" ? params.userId : "";
  const peerName = (typeof params.name === "string" && params.name) || "Traveller";

  const me = useAppSelector(selectCurrentUser);
  const myId: string = me?.id ?? "";

  const [inputText, setInputText] = useState("");
  const scrollRef = useRef<ScrollView>(null);

  const { data, refetch } = useGetDirectMessagesQuery(peerId, {
    skip: !peerId,
    pollingInterval: 4000,
  });
  const [sendDirectMessage, { isLoading: isSending }] = useSendDirectMessageMutation();

  // Backend paginates messages under data.items.
  const messages: any[] = data?.data?.items ?? data?.data?.messages ?? [];

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages.length]);

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text || !peerId || isSending) return;
    setInputText("");
    try {
      await sendDirectMessage({ userId: peerId, content: text }).unwrap();
      refetch();
    } catch {
      Alert.alert("Error", "Could not send message. Please try again.");
      setInputText(text);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />

      <ChatHeader
        title={peerName}
        initials={initialsOf(peerName)}
        onBack={() => router.back()}
        actions={[
          { icon: "person", onPress: () => Alert.alert("Profile", "Opening profiles from chat is coming soon.") },
        ]}
      />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView
          ref={scrollRef}
          style={{ flex: 1, backgroundColor: C.cream }}
          contentContainerStyle={{ padding: 12, gap: 10 }}
        >
          {messages.length === 0 ? (
            <SystemNote>Say hello 👋 — start the conversation</SystemNote>
          ) : (
            messages.map((msg) => {
              const isMe = msg.senderId === myId;
              return (
                <ChatBubble
                  key={msg.id}
                  mine={isMe}
                  text={msg.content}
                  time={fmtTime(msg.createdAt)}
                  initials={isMe ? undefined : initialsOf(peerName)}
                />
              );
            })
          )}
        </ScrollView>

        <Composer
          value={inputText}
          onChange={setInputText}
          onSend={handleSend}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
