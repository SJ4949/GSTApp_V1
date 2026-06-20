import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import ChatDetailScreen, {
  ChatThread,
} from "../dashboard/screens/ChatDetailScreen";

export default function ChatDetailRoute() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id: string;
    initials: string;
    bg: string;
    color: string;
    name: string;
    time: string;
    preview: string;
    badge: string;
    badgeBg: string;
    badgeColor: string;
    unread: string;
  }>();

  const thread: ChatThread = {
    id: params.id ?? "",
    initials: params.initials ?? "",
    bg: params.bg ?? "#EAF6F1",
    color: params.color ?? "#1B7A55",
    name: params.name ?? "",
    time: params.time ?? "",
    preview: params.preview ?? "",
    badge: params.badge ?? "",
    badgeBg: params.badgeBg ?? "#FDF0DC",
    badgeColor: params.badgeColor ?? "#C47E2A",
    unread: Number(params.unread ?? 0),
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: "#1C2B3A" }}
      edges={["top", "bottom"]}
    >
      <StatusBar style="light" />
      <ChatDetailScreen thread={thread} onBack={() => router.back()} />
    </SafeAreaView>
  );
}
