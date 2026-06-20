import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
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
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

// ─── Reusable Attachment Sheet ────────────────────────────────────────────────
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
        {/* Handle */}
        <View style={{ alignItems: "center", paddingTop: 12, paddingBottom: 4 }}>
          <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: "#E0E0E0" }} />
        </View>
        <Text style={{ fontSize: 13, fontWeight: "700", color: P.navy, textAlign: "center", paddingVertical: 10 }}>Share attachment</Text>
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
            <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: P.cream2, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 20 }}>{opt.emoji}</Text>
            </View>
            <View>
              <Text style={{ fontSize: 13, fontWeight: "600", color: P.text }}>{opt.label}</Text>
              <Text style={{ fontSize: 11, color: P.muted }}>{opt.sub}</Text>
            </View>
          </TouchableOpacity>
        ))}
        <TouchableOpacity onPress={onClose} style={{ margin: 16, backgroundColor: P.cream2, borderRadius: 12, padding: 13, alignItems: "center" }}>
          <Text style={{ fontSize: 13, fontWeight: "600", color: P.muted }}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const MSGS = [
  { id: "m0", from: "system", text: "You follow each other · Since Jun 2025" },
  {
    id: "m1",
    from: "other",
    text: "Bro are you going to Kasol next month? 🏔️ I'm planning a week-long trip!",
    time: "11:22 AM",
  },
  {
    id: "m2",
    from: "user",
    text: "Yesss!! I've been thinking about Kheerganga trek too. Should we go together?",
    time: "11:24 AM",
  },
  {
    id: "m3",
    from: "other",
    text: "That would be epic! I can share my saved itinerary with you 👇",
    time: "11:25 AM",
  },
  { id: "m4", from: "itinerary", title: "Kasol · 5 Days", sub: "Shared itinerary · 8 places" },
  {
    id: "m5",
    from: "user",
    text: "Amazing! Let me check it out and I'll send you mine for Kheerganga 🙌",
    time: "11:26 AM",
  },
];

export default function P2PChatScreen() {
  const [msgs, setMsgs] = useState(MSGS);
  const [inputText, setInputText] = useState("");
  const [attachVisible, setAttachVisible] = useState(false);

  const handleSend = () => {
    const text = inputText.trim();
    if (!text) return;
    setMsgs((prev) => [...prev, { id: `u_${Date.now()}`, from: "user", text, time: "Now" }]);
    setInputText("");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={P.navy} />
      {/* Header */}
      <View
        style={{
          backgroundColor: P.navy,
          paddingHorizontal: 16,
          paddingVertical: 12,
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
        }}
      >
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
        </TouchableOpacity>
        <View
          style={{
            width: 38,
            height: 38,
            borderRadius: 19,
            backgroundColor: P.lilacBg,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 13, fontWeight: "700", color: P.lilac }}>
            RS
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 13, fontWeight: "600", color: "#fff" }}>
            rohan_adventures
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: "#4ADE80" }} />
            <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.5)" }}>Online</Text>
          </View>
        </View>
        <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
          <TouchableOpacity><Text style={{ fontSize: 18, color: "rgba(255,255,255,0.7)" }}>📞</Text></TouchableOpacity>
          <TouchableOpacity><Text style={{ fontSize: 18, color: "rgba(255,255,255,0.7)" }}>👤</Text></TouchableOpacity>
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          style={{ flex: 1, backgroundColor: P.cream }}
          contentContainerStyle={{ padding: 12, gap: 10 }}
        >
          {msgs.map((msg) => {
            if (msg.from === "system") {
              return (
                <View key={msg.id} style={{ alignItems: "center" }}>
                  <View style={{ backgroundColor: P.cream2, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 }}>
                    <Text style={{ fontSize: 9, color: P.muted }}>{msg.text}</Text>
                  </View>
                </View>
              );
            }
            if (msg.from === "itinerary") {
              return (
                <View key={msg.id} style={{ alignSelf: "flex-start", maxWidth: "80%", backgroundColor: "#fff", borderWidth: 1.5, borderColor: P.border, borderRadius: 12, padding: 10 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <Text style={{ fontSize: 18 }}>🗺️</Text>
                    <View>
                      <Text style={{ fontSize: 11, fontWeight: "600", color: P.text }}>{(msg as any).title}</Text>
                      <Text style={{ fontSize: 9, color: P.muted }}>{(msg as any).sub}</Text>
                    </View>
                  </View>
                  <View style={{ flexDirection: "row", gap: 6 }}>
                    <TouchableOpacity style={{ flex: 1, backgroundColor: P.lilacBg, borderRadius: 7, padding: 5, alignItems: "center" }}>
                      <Text style={{ fontSize: 9, fontWeight: "600", color: P.lilac }}>View Plan →</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ flex: 1, backgroundColor: P.coralBg, borderRadius: 7, padding: 5, alignItems: "center" }}>
                      <Text style={{ fontSize: 9, fontWeight: "600", color: P.coral }}>Copy to Mine</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            }
            const isMe = msg.from === "user";
            return (
              <View key={msg.id} style={{ flexDirection: isMe ? "row-reverse" : "row", gap: 8, alignItems: "flex-end" }}>
                {!isMe && (
                  <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: P.lilacBg, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 10, fontWeight: "700", color: P.lilac }}>RS</Text>
                  </View>
                )}
                <View style={{ maxWidth: "75%", backgroundColor: isMe ? P.coral : "#fff", borderRadius: 14,
                  borderBottomRightRadius: isMe ? 4 : 14, borderBottomLeftRadius: isMe ? 14 : 4,
                  padding: 10, borderWidth: isMe ? 0 : 1.5, borderColor: P.border }}>
                  <Text style={{ fontSize: 11, color: isMe ? "#fff" : P.text, lineHeight: 16 }}>{msg.text}</Text>
                  <Text style={{ fontSize: 8, color: isMe ? "rgba(255,255,255,0.6)" : P.muted, marginTop: 3 }}>{msg.time}</Text>
                </View>
              </View>
            );
          })}
        </ScrollView>

        {/* Quick actions */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 10,
            gap: 6,
            paddingVertical: 5,
            alignItems: "center",
          }}
          style={{ borderTopWidth: 1, borderTopColor: P.border, maxHeight: 36 }}
        >
          {[
            "📋 Share itinerary",
            "📍 Share location",
            "👥 Invite to group",
          ].map((chip) => (
            <TouchableOpacity
              key={chip}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 20,
                backgroundColor: "#fff",
                borderWidth: 1.5,
                borderColor: P.border,
              }}
            >
              <Text style={{ fontSize: 10, color: P.muted }}>{chip}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Input */}
        <View
          style={{
            flexDirection: "row",
            paddingHorizontal: 10,
            paddingVertical: 8,
            gap: 8,
            alignItems: "center",
            borderTopWidth: 1,
            borderTopColor: P.border,
            backgroundColor: "#fff",
          }}
        >
          {/* Attachment button */}
          <TouchableOpacity
            onPress={() => setAttachVisible(true)}
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: P.cream2,
              alignItems: "center",
              justifyContent: "center",
            }}
            activeOpacity={0.75}
          >
            <Text style={{ fontSize: 18 }}>📎</Text>
          </TouchableOpacity>
          <TextInput
            placeholder="Message…"
            placeholderTextColor={P.muted}
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={handleSend}
            returnKeyType="send"
            style={{
              flex: 1,
              backgroundColor: P.cream2,
              borderRadius: 22,
              paddingHorizontal: 14,
              paddingVertical: 8,
              fontSize: 12,
              color: P.text,
            }}
          />
          <TouchableOpacity
            onPress={handleSend}
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: P.coral,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 16, color: "#fff" }}>➤</Text>
          </TouchableOpacity>
        </View>
        <AttachmentSheet visible={attachVisible} onClose={() => setAttachVisible(false)} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
