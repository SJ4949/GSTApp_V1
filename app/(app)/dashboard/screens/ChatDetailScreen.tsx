import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { C } from "../tokens";

// ─── Attachment Sheet ────────────────────────────────────────────────────────
function AttachmentSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const options = [
    { emoji: "📷", label: "Camera",       sub: "Take a photo or video" },
    { emoji: "🖼️", label: "Photo Library", sub: "Share from your gallery" },
    { emoji: "📄", label: "Document",      sub: "Share a PDF, doc or file" },
    { emoji: "📍", label: "Location",      sub: "Share your current location" },
  ];
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.45)" }} onPress={onClose} />
      <View style={{ backgroundColor: "#fff", borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: 28 }}>
        <View style={{ alignItems: "center", paddingTop: 12, paddingBottom: 4 }}>
          <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: "#E0E0E0" }} />
        </View>
        <Text style={{ fontSize: 13, fontWeight: "700", color: C.navy, textAlign: "center", paddingVertical: 10 }}>Share attachment</Text>
        {options.map((opt, i) => (
          <TouchableOpacity
            key={opt.label}
            onPress={() => { onClose(); Alert.alert(opt.label, `${opt.label} picker coming soon`); }}
            activeOpacity={0.75}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 14,
              paddingHorizontal: 20,
              paddingVertical: 13,
              borderTopWidth: i === 0 ? 1 : 0,
              borderTopColor: "#F0F0F0",
              borderBottomWidth: 1,
              borderBottomColor: "#F0F0F0",
            }}
          >
            <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: C.cream, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 20 }}>{opt.emoji}</Text>
            </View>
            <View>
              <Text style={{ fontSize: 13, fontWeight: "600", color: C.text }}>{opt.label}</Text>
              <Text style={{ fontSize: 11, color: C.muted }}>{opt.sub}</Text>
            </View>
          </TouchableOpacity>
        ))}
        <TouchableOpacity onPress={onClose} style={{ margin: 16, backgroundColor: C.cream, borderRadius: 12, padding: 13, alignItems: "center" }}>
          <Text style={{ fontSize: 13, fontWeight: "600", color: C.muted }}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

export interface ChatThread {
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
  unread: number;
}

interface Props {
  thread: ChatThread;
  onBack: () => void;
}

export default function ChatDetailScreen({ thread, onBack }: Props) {
  const [replyText, setReplyText] = useState("");
  const [attachVisible, setAttachVisible] = useState(false);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: C.cream }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* ── Header ── */}
      <View
        style={{
          backgroundColor: C.navy,
          paddingTop: 16,
          paddingBottom: 12,
          paddingHorizontal: 12,
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
        }}
      >
        {/* Back button */}
        <TouchableOpacity
          onPress={onBack}
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: "rgba(255,255,255,0.1)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 16, color: "#fff" }}>‹</Text>
        </TouchableOpacity>

        {/* Avatar */}
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: thread.bg,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 13, fontWeight: "700", color: thread.color }}>
            {thread.initials}
          </Text>
        </View>

        {/* Name + sub-label */}
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>
            {thread.name}
          </Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.55)" }}>
            {thread.badge}
          </Text>
        </View>

        {/* Online pill */}
        <View
          style={{
            backgroundColor: C.greenBg,
            borderRadius: 6,
            paddingHorizontal: 8,
            paddingVertical: 3,
          }}
        >
          <Text style={{ fontSize: 9, fontWeight: "600", color: C.green }}>
            Online
          </Text>
        </View>
      </View>

      {/* ── Messages ── */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 14, gap: 10 }}
        showsVerticalScrollIndicator={false}
      >
        {/* User message — RIGHT */}
        <View
          style={{
            alignSelf: "flex-end",
            backgroundColor: C.navy,
            borderRadius: 14,
            borderBottomRightRadius: 3,
            padding: 10,
            maxWidth: "82%",
          }}
        >
          <Text style={{ fontSize: 12, color: "#fff", lineHeight: 18 }}>
            {thread.preview}
          </Text>
          <Text
            style={{
              fontSize: 9,
              color: "rgba(255,255,255,0.45)",
              marginTop: 3,
              textAlign: "right",
            }}
          >
            10:42 AM
          </Text>
        </View>

        {/* AI drafted reply — appears on LEFT */}
        <View
          style={{
            alignSelf: "flex-start",
            backgroundColor: C.tealBg,
            borderRadius: 14,
            borderBottomLeftRadius: 3,
            padding: 10,
            maxWidth: "82%",
            borderWidth: 1,
            borderColor: "rgba(13,115,119,0.2)",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 5,
              marginBottom: 5,
            }}
          >
            <View
              style={{
                backgroundColor: C.teal,
                borderRadius: 4,
                paddingHorizontal: 6,
                paddingVertical: 2,
              }}
            >
              <Text style={{ fontSize: 8, color: "#fff", fontWeight: "700" }}>
                ✦ AI
              </Text>
            </View>
          </View>
          <Text style={{ fontSize: 12, color: C.teal, lineHeight: 18 }}>
            Yes! We have beginner batches with certified guides. It's a 6-day
            moderate trek with full support.
          </Text>
          <Text style={{ fontSize: 9, color: C.muted, marginTop: 4 }}>
            10:45 AM
          </Text>
        </View>

        {/* AI suggestion bar */}
        <View
          style={{
            backgroundColor: C.tealBg,
            padding: 10,
            borderRadius: 10,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Text
            style={{ fontSize: 11, color: C.teal, flex: 1, lineHeight: 16 }}
          >
            "Would you like me to share our beginner trek brochure and upcoming
            dates?"
          </Text>
          <TouchableOpacity
            onPress={() =>
              setReplyText(
                "Would you like me to share our beginner trek brochure and upcoming dates?"
              )
            }
          >
            <Text style={{ fontSize: 11, fontWeight: "700", color: C.teal }}>
              Use →
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* ── Input row ── */}
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          paddingHorizontal: 12,
          paddingVertical: 10,
          borderTopWidth: 1,
          borderTopColor: C.border,
          backgroundColor: "#fff",
          alignItems: "center",
        }}
      >
        <TextInput
          value={replyText}
          onChangeText={setReplyText}
          style={{
            flex: 1,
            backgroundColor: C.cream,
            borderWidth: 1.5,
            borderColor: C.border,
            borderRadius: 22,
            paddingHorizontal: 14,
            paddingVertical: 8,
            fontSize: 12,
            color: C.text,
          }}
          placeholder="Type a reply…"
          placeholderTextColor={C.muted}
          multiline
        />
        <TouchableOpacity
          onPress={() => setAttachVisible(true)}
          activeOpacity={0.75}
          style={{
            width: 34,
            height: 34,
            backgroundColor: C.cream2,
            borderRadius: 17,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 16 }}>📎</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            width: 34,
            height: 34,
            backgroundColor: C.cream2,
            borderRadius: 17,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 16 }}>📋</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            width: 34,
            height: 34,
            backgroundColor: C.amber,
            borderRadius: 17,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 14, color: "#fff" }}>→</Text>
        </TouchableOpacity>
      </View>
      <AttachmentSheet visible={attachVisible} onClose={() => setAttachVisible(false)} />
    </KeyboardAvoidingView>
  );
}
