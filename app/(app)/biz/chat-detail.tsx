import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/theme";
import ChatDetailScreen, {
  ChatThread,
} from "../dashboard/screens/ChatDetailScreen";

export default function ChatDetailRoute() {
  const router = useRouter();
  const { t } = useTheme();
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
    bg: params.bg ?? t.okDim,
    color: params.color ?? t.ok,
    name: params.name ?? "",
    time: params.time ?? "",
    preview: params.preview ?? "",
    badge: params.badge ?? "",
    badgeBg: params.badgeBg ?? t.warmDim,
    badgeColor: params.badgeColor ?? t.warm,
    unread: Number(params.unread ?? 0),
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: "#101A30" }}
      edges={["top", "bottom"]}
    >
      <StatusBar style="light" />
      <ChatDetailScreen thread={thread} onBack={() => router.back()} />
    </SafeAreaView>
  );
}
