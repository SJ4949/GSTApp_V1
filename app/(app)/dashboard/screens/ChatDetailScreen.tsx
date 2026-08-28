import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { SkeletonGroup } from "@/components/ui/Skeleton";
import { useGetMessagesQuery, useSendMessageMutation } from "@/store/apiSlice";
import { selectCurrentUser } from "@/store/authSlice";
import { useAppSelector } from "@/store/hooks";
import { actionGradients, font, headerGradient, radius, space, useTheme } from "@/theme";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// ─── Attachment Sheet ────────────────────────────────────────────────────────
function AttachmentSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { t } = useTheme();
  const options: { icon: IconName; label: string; sub: string }[] = [
    { icon: "camera", label: "Camera",        sub: "Take a photo or video" },
    { icon: "image",  label: "Photo Library", sub: "Share from your gallery" },
    { icon: "file",   label: "Document",      sub: "Share a PDF, doc or file" },
    { icon: "mappin", label: "Location",      sub: "Share your current location" },
  ];
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: "rgba(10,15,29,0.55)" }} onPress={onClose} />
      <View
        style={{
          backgroundColor: t.surface,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          borderWidth: 1,
          borderColor: t.lineSoft,
          paddingBottom: 28,
        }}
      >
        <View style={{ alignItems: "center", paddingTop: 12, paddingBottom: 4 }}>
          <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: t.line }} />
        </View>
        <Text
          style={{
            fontSize: 13, fontFamily: font.displaySemi, color: t.text,
            textAlign: "center", paddingVertical: 10,
          }}
        >
          Share attachment
        </Text>
        {options.map((opt, i) => (
          <TouchableOpacity
            key={opt.label}
            onPress={() => { onClose(); Alert.alert(opt.label, `${opt.label} picker coming soon`); }}
            activeOpacity={0.75}
            style={{
              flexDirection: "row", alignItems: "center", gap: 14,
              paddingHorizontal: 20, paddingVertical: 13,
              borderTopWidth: i === 0 ? 1 : 0, borderTopColor: t.lineSoft,
              borderBottomWidth: 1, borderBottomColor: t.lineSoft,
            }}
          >
            <View
              style={{
                width: 42, height: 42, borderRadius: 21,
                backgroundColor: t.accentDim,
                alignItems: "center", justifyContent: "center",
              }}
            >
              <Icon name={opt.icon} size={20} color={t.accent} />
            </View>
            <View>
              <Text style={{ fontSize: 13, fontFamily: font.bodySemi, color: t.text }}>{opt.label}</Text>
              <Text style={{ fontSize: 11, fontFamily: font.bodyMedium, color: t.muted }}>{opt.sub}</Text>
            </View>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          onPress={onClose}
          style={{
            margin: 16, backgroundColor: t.glass, borderWidth: 1, borderColor: t.line,
            borderRadius: radius.md, padding: 13, alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 13, fontFamily: font.bodySemi, color: t.muted }}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

// ─── Types ───────────────────────────────────────────────────────────────────
export interface ChatThread {
  id: string;         // bookingId
  initials: string;
  bg: string;
  color: string;
  name: string;
  time: string;
  preview: string;
  badge: string;
  badgeBg: string;
  badgeColor: string;
  unread: number;
}

interface Props {
  thread: ChatThread;
  onBack: () => void;
}

// ─── Message bubble ───────────────────────────────────────────────────────────
function fmtMsgTime(iso: string) {
  const d = new Date(iso);
  if (!iso || iso.startsWith("0001")) return "";
  return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

function Bubble({ msg, isMine }: { msg: any; isMine: boolean }) {
  const { t } = useTheme();
  const [from, to] = actionGradients.blue;

  const inner = (
    <>
      <Text style={{ fontSize: 12, fontFamily: font.bodyMedium, color: isMine ? "#fff" : t.text, lineHeight: 18 }}>
        {msg.content}
      </Text>
      <Text
        style={{
          fontSize: 9,
          fontFamily: font.bodyMedium,
          color: isMine ? "rgba(255,255,255,0.55)" : t.faint,
          marginTop: 3,
          textAlign: "right",
        }}
      >
        {fmtMsgTime(msg.createdAt)}
        {isMine && (msg.isRead ? "  ✓✓" : "  ✓")}
      </Text>
    </>
  );

  return (
    <View
      style={{
        alignSelf: isMine ? "flex-end" : "flex-start",
        maxWidth: "82%",
        marginBottom: 6,
      }}
    >
      {!isMine && msg.sender?.name && (
        <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.muted, marginBottom: 2, marginLeft: 4 }}>
          {msg.sender.name}
        </Text>
      )}
      {isMine ? (
        // my messages ride the glacier-blue gradient — pops in both modes
        <LinearGradient
          colors={[from, to]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.7, y: 1 }}
          style={{
            borderRadius: 14,
            borderBottomRightRadius: 3,
            padding: 10,
          }}
        >
          {inner}
        </LinearGradient>
      ) : (
        <View
          style={{
            backgroundColor: t.surface,
            borderRadius: 14,
            borderBottomLeftRadius: 3,
            padding: 10,
            borderWidth: 1,
            borderColor: t.line,
          }}
        >
          {inner}
        </View>
      )}
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function ChatDetailScreen({ thread, onBack }: Props) {
  const { t } = useTheme();
  const currentUser = useAppSelector(selectCurrentUser);
  const [replyText, setReplyText] = useState("");
  const [attachVisible, setAttachVisible] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const { data, isLoading } = useGetMessagesQuery(thread.id, {
    pollingInterval: 10_000,   // check for new messages every 10 s
    skip: !thread.id,
  });
  const [sendMessage, { isLoading: isSending }] = useSendMessageMutation();

  const messages: any[] = data?.data?.items ?? [];

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 50);
    }
  }, [messages.length]);

  async function handleSend() {
    const text = replyText.trim();
    if (!text || isSending) return;
    setReplyText("");
    try {
      await sendMessage({ bookingId: thread.id, content: text }).unwrap();
    } catch {
      Alert.alert("Error", "Failed to send message. Please try again.");
      setReplyText(text); // restore on failure
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: t.ground }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* ── Header — the constant slate band ── */}
      <LinearGradient
        colors={[...headerGradient.colors]}
        start={headerGradient.start}
        end={headerGradient.end}
        style={{
          paddingTop: 16, paddingBottom: 12, paddingHorizontal: 12,
          flexDirection: "row", alignItems: "center", gap: 10,
          borderBottomWidth: 1, borderBottomColor: headerGradient.hairline,
        }}
      >
        <PressableScale
          haptic={false}
          onPress={onBack}
          style={{
            width: 32, height: 32, borderRadius: 16,
            backgroundColor: "rgba(151,178,255,0.14)",
            alignItems: "center", justifyContent: "center",
          }}
        >
          <Icon name="back" size={16} color={headerGradient.text} />
        </PressableScale>

        <View
          style={{
            width: 36, height: 36, borderRadius: 18,
            backgroundColor: "rgba(79,217,232,0.2)",
            alignItems: "center", justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 13, fontFamily: font.bodyBold, color: "#BFEFF7" }}>
            {thread.initials}
          </Text>
        </View>

        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontFamily: font.displaySemi, color: headerGradient.text }}>
            {thread.name}
          </Text>
          <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: headerGradient.subText }}>
            {thread.badge}
          </Text>
        </View>

        <View
          style={{
            backgroundColor: "rgba(61,220,151,0.16)",
            borderWidth: 1,
            borderColor: "rgba(61,220,151,0.4)",
            borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3,
          }}
        >
          <Text style={{ fontSize: 9, fontFamily: font.bodyBold, color: "#3DDC97" }}>Online</Text>
        </View>
      </LinearGradient>

      {/* ── Messages ── */}
      {isLoading && messages.length === 0 ? (
        <View style={{ flex: 1, padding: space.lg }}>
          <SkeletonGroup rows={6} height={44} />
        </View>
      ) : messages.length === 0 ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: 8 }}>
          <View
            style={{
              width: 56, height: 56, borderRadius: radius.pill,
              backgroundColor: t.accentDim,
              alignItems: "center", justifyContent: "center",
            }}
          >
            <Icon name="messages" size={26} color={t.accent} />
          </View>
          <Text style={{ fontSize: 12, fontFamily: font.bodyMedium, color: t.muted }}>
            No messages yet — say hello!
          </Text>
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 14 }}
          renderItem={({ item }) => (
            <Bubble msg={item} isMine={item.senderId === currentUser?.id} />
          )}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* ── Input row ── */}
      <View
        style={{
          flexDirection: "row", gap: 8,
          paddingHorizontal: 12, paddingVertical: 10,
          borderTopWidth: 1, borderTopColor: t.lineSoft,
          backgroundColor: t.surface, alignItems: "center",
        }}
      >
        <TextInput
          value={replyText}
          onChangeText={setReplyText}
          style={{
            flex: 1, backgroundColor: t.glass,
            borderWidth: 1, borderColor: t.line,
            borderRadius: 22, paddingHorizontal: 14, paddingVertical: 8,
            fontSize: 12, fontFamily: font.bodyMedium, color: t.text,
          }}
          placeholder="Type a reply…"
          placeholderTextColor={t.faint}
          multiline
        />
        <PressableScale
          haptic={false}
          onPress={() => setAttachVisible(true)}
          style={{
            width: 34, height: 34, backgroundColor: t.glass,
            borderWidth: 1, borderColor: t.line, borderRadius: 17,
            alignItems: "center", justifyContent: "center",
          }}
        >
          <Icon name="attach" size={16} color={t.muted} />
        </PressableScale>
        <PressableScale
          onPress={handleSend}
          disabled={isSending || !replyText.trim()}
          style={{
            width: 34, height: 34, backgroundColor: t.accent, borderRadius: 17,
            alignItems: "center", justifyContent: "center",
            opacity: isSending || !replyText.trim() ? 0.5 : 1,
          }}
        >
          {isSending ? (
            <ActivityIndicator size="small" color={t.onAccent} />
          ) : (
            <Icon name="send" size={15} color={t.onAccent} weight="fill" />
          )}
        </PressableScale>
      </View>

      <AttachmentSheet visible={attachVisible} onClose={() => setAttachVisible(false)} />
    </KeyboardAvoidingView>
  );
}
