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

// ─── Attachment Sheet ─────────────────────────────────────────────────────────────────
function AttachmentSheet({ visible, onClose, accentColor = P.lilac }: { visible: boolean; onClose: () => void; accentColor?: string }) {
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

const MESSAGES = [
  {
    id: "m0",
    from: "system",
    text: "Aarav joined the group · Jun 10",
  },
  {
    id: "m1",
    from: "system",
    text: "priya_explorers joined the group · Just now 🔔",
  },
  {
    id: "m2",
    from: "NK",
    sender: "Neha K.",
    bg: P.blueBg,
    color: P.blue,
    text: "Hey everyone! Super excited for Manali 🏔️ Has anyone booked the Solang Valley cable car yet?",
    time: "10:30 AM",
  },
  {
    id: "m3",
    from: "KP",
    sender: "Karan P.",
    bg: P.greenBg,
    color: P.green,
    text: "Not yet! Should we book it together via the business chat? Might get a group discount 💡",
    time: "10:32 AM",
  },
  {
    id: "m4",
    from: "user",
    text: "Great idea! I'll message Himalayan Ventures in the sub-chat 👍",
    time: "10:34 AM",
  },
];

const QUICK_SHARES = [
  "📋 Share itinerary",
  "📍 Share location",
  "💸 Group expense",
  "🗳️ Poll",
];

export default function GroupChatScreen() {
  const [subView, setSubView] = useState<
    "chat" | "expenses" | "members" | "vote"
  >("chat");
  const [inputText, setInputText] = useState("");
  const [chatMsgs, setChatMsgs] = useState(MESSAGES);
  const [attachVisible, setAttachVisible] = useState(false);

  const handleSend = () => {
    const text = inputText.trim();
    if (!text) return;
    setChatMsgs((prev) => [...prev, { id: `u_${Date.now()}`, from: "user", text, time: "Now" }]);
    setInputText("");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={P.lilac} />
      {/* Header */}
      <View
        style={{
          backgroundColor: P.lilac,
          paddingHorizontal: 16,
          paddingVertical: 12,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            marginBottom: 8,
          }}
        >
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
          </TouchableOpacity>
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: "rgba(255,255,255,0.25)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 20 }}>🏔️</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>
              Manali Explorers
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: "#4ADE80" }} />
              <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.6)" }}>
                3 members · Jun 14–20
              </Text>
            </View>
          </View>
          <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
            <TouchableOpacity onPress={() => router.push("/(app)/personal/group-members")}>
              <Text style={{ fontSize: 18, color: "rgba(255,255,255,0.8)" }}>👥</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push("/(app)/personal/safety-actions?type=group&name=Manali+Explorers")}>
              <Text style={{ fontSize: 18, color: "rgba(255,255,255,0.8)" }}>⋯</Text>
            </TouchableOpacity>
          </View>
        </View>
        {/* Sub-view tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: "row", gap: 6 }}>
            {(
              [
                ["chat", "💬 Chat"],
                ["expenses", "💸 Expenses"],
                ["members", "👥 Members"],
                ["photos", "📷 Photos"],
              ] as const
            ).map(([key, label]) => (
              <TouchableOpacity
                key={key}
                onPress={() => {
                  if (key === "members")
                    router.push("/(app)/personal/group-members");
                  else if (key === "photos")
                    router.push("/(app)/personal/group-photos");
                  else setSubView(key);
                }}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 4,
                  borderRadius: 20,
                  backgroundColor:
                    subView === key ? "#fff" : "rgba(255,255,255,0.18)",
                }}
              >
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: "600",
                    color: subView === key ? P.lilac : "#fff",
                  }}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Business sub-chat shortcut */}
      <TouchableOpacity
        onPress={() => router.push("/(app)/personal/booking-chat")}
        style={{
          flexDirection: "row", alignItems: "center", gap: 10,
          backgroundColor: "rgba(124,111,255,0.12)", borderRadius: 10,
          padding: 10, marginHorizontal: 10, marginTop: 6, marginBottom: 2,
          borderWidth: 1, borderColor: "rgba(124,111,255,0.2)",
        }}
      >
        <Text style={{ fontSize: 18 }}>🏡</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 11, fontWeight: "600", color: "#fff" }}>Snow Peak Lodge</Text>
          <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.6)" }}>Group business chat · All members + business</Text>
        </View>
        <Text style={{ fontSize: 14, color: "rgba(255,255,255,0.5)" }}>›</Text>
      </TouchableOpacity>

      {subView === "expenses" ? (
        <ExpenseSubView />
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          {/* Messages */}
          <ScrollView
            style={{ flex: 1, backgroundColor: P.cream }}
            contentContainerStyle={{ padding: 12, gap: 10 }}
          >
            {chatMsgs.map((msg) => {
              if (msg.from === "system")
                return (
                  <View key={msg.id} style={{ alignItems: "center" }}>
                    <View
                      style={{
                        backgroundColor: P.cream2,
                        borderRadius: 20,
                        paddingHorizontal: 12,
                        paddingVertical: 4,
                      }}
                    >
                      <Text style={{ fontSize: 9, color: P.muted }}>
                        {msg.text}
                      </Text>
                    </View>
                  </View>
                );
              const isMe = msg.from === "user";
              return (
                <View
                  key={msg.id}
                  style={{
                    flexDirection: isMe ? "row-reverse" : "row",
                    gap: 8,
                    alignItems: "flex-end",
                  }}
                >
                  {!isMe && (
                    <View
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 14,
                        backgroundColor: (msg as any).bg,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 10,
                          fontWeight: "700",
                          color: (msg as any).color,
                        }}
                      >
                        {msg.from}
                      </Text>
                    </View>
                  )}
                  <View style={{ maxWidth: "72%" }}>
                    {!isMe && (msg as any).sender && (
                      <Text style={{ fontSize: 9, fontWeight: "600", color: P.lilac, marginBottom: 3 }}>
                        {(msg as any).sender}
                      </Text>
                    )}
                    <View
                      style={{
                        backgroundColor: isMe ? P.lilac : "#fff",
                        borderRadius: 14,
                        borderBottomRightRadius: isMe ? 4 : 14,
                        borderBottomLeftRadius: isMe ? 14 : 4,
                        padding: 10,
                        borderWidth: isMe ? 0 : 1.5,
                        borderColor: P.border,
                      }}
                    >
                      <Text style={{ fontSize: 11, color: isMe ? "#fff" : P.text, lineHeight: 16 }}>
                        {msg.text}
                      </Text>
                      <Text style={{ fontSize: 8, color: isMe ? "rgba(255,255,255,0.6)" : P.muted, marginTop: 3 }}>
                        {msg.time}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}

            {/* Poll card */}
            <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: P.border, borderRadius: 12, padding: 10, maxWidth: "82%" }}>
              <Text style={{ fontSize: 10, fontWeight: "600", color: P.text, marginBottom: 6 }}>
                📊 Karan P. · What time to leave for Rohtang?
              </Text>
              {[
                { label: "🕕 6:00 AM", votes: 2, winner: true },
                { label: "🕖 7:00 AM", votes: 1, winner: false },
                { label: "🕗 8:00 AM", votes: 0, winner: false },
              ].map((opt) => (
                <View key={opt.label} style={{
                  backgroundColor: opt.winner ? P.lilacBg : P.cream2,
                  borderRadius: 20, padding: 6, paddingHorizontal: 10,
                  flexDirection: "row", justifyContent: "space-between", marginBottom: 5,
                }}>
                  <Text style={{ fontSize: 10, color: opt.winner ? P.lilac : P.text }}>{opt.label}</Text>
                  <Text style={{ fontSize: 9, fontWeight: "700", color: opt.winner ? P.lilac : P.muted }}>
                    {opt.votes} vote{opt.votes !== 1 ? "s" : ""}
                  </Text>
                </View>
              ))}
              <Text style={{ fontSize: 9, color: P.muted, marginTop: 3 }}>3 votes · Tap to vote</Text>
            </View>
          </ScrollView>

          {/* Quick shares */}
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
            {QUICK_SHARES.map((chip) => (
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
            <TouchableOpacity
              onPress={() => setAttachVisible(true)}
              activeOpacity={0.75}
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: P.cream2,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 16 }}>📎</Text>
            </TouchableOpacity>
            <TextInput
              placeholder="Message group…"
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
            <TouchableOpacity style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: P.cream2, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 16 }}>🎙️</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSend}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: P.lilac,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 16, color: "#fff" }}>➤</Text>
            </TouchableOpacity>
          </View>
          <AttachmentSheet visible={attachVisible} onClose={() => setAttachVisible(false)} accentColor={P.lilac} />
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

/* ── Expense sub-view (Screen 12 inlined) ── */
function ExpenseSubView() {
  const MEMBERS = [
    {
      name: "Aarav (You)",
      initials: "AM",
      bg: P.coralBg,
      color: P.coral,
      paid: 3200,
      owes: 0,
      balance: +1066,
      isYou: true,
    },
    {
      name: "Neha",
      initials: "NK",
      bg: P.blueBg,
      color: P.blue,
      paid: 800,
      owes: 1066,
      balance: -266,
      isYou: false,
    },
    {
      name: "Rohan",
      initials: "RS",
      bg: P.lilacBg,
      color: P.lilac,
      paid: 1600,
      owes: 1066,
      balance: +534,
      isYou: false,
    },
  ];
  const EXPENSES = [
    {
      emoji: "🏡",
      label: "Snow Peak Lodge",
      amount: "₹3,500",
      split: "Aarav paid · ÷3",
      date: "Jun 14",
    },
    {
      emoji: "🍛",
      label: "Group dinner · Old Manali",
      amount: "₹1,200",
      split: "Neha paid · ÷3",
      date: "Jun 14",
    },
    {
      emoji: "🏔️",
      label: "Rohtang permit × 3",
      amount: "₹1,500",
      split: "Rohan paid · ÷3",
      date: "Jun 16",
    },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: P.cream }}
      showsVerticalScrollIndicator={false}
    >
      {/* Total */}
      <View
        style={{
          margin: 14,
          backgroundColor: P.navy,
          borderRadius: 14,
          padding: 14,
        }}
      >
        <Text
          style={{
            fontSize: 10,
            color: "rgba(255,255,255,0.5)",
            marginBottom: 4,
          }}
        >
          Total group spend
        </Text>
        <Text style={{ fontSize: 24, fontWeight: "800", color: "#fff" }}>
          ₹5,300
        </Text>
        <Text
          style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", marginTop: 2 }}
        >
          ÷ 3 members · ₹1,766 each
        </Text>
      </View>

      {/* Balances */}
      <View
        style={{
          marginHorizontal: 14,
          marginBottom: 12,
          backgroundColor: "#fff",
          borderWidth: 1.5,
          borderColor: P.border,
          borderRadius: 14,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            padding: 10,
            borderBottomWidth: 1,
            borderBottomColor: P.cream2,
          }}
        >
          <Text style={{ fontSize: 11, fontWeight: "700", color: P.navy }}>
            Balances
          </Text>
        </View>
        {MEMBERS.map((m, i) => (
          <View
            key={m.name}
            style={{
              flexDirection: "row",
              alignItems: "center",
              padding: 10,
              gap: 10,
              borderBottomWidth: i < MEMBERS.length - 1 ? 1 : 0,
              borderBottomColor: P.cream2,
            }}
          >
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: m.bg,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: "700", color: m.color }}>
                {m.initials}
              </Text>
            </View>
            <Text
              style={{
                flex: 1,
                fontSize: 11,
                fontWeight: m.isYou ? "700" : "500",
                color: P.text,
              }}
            >
              {m.name}
            </Text>
            <Text
              style={{
                fontSize: 11,
                fontWeight: "700",
                color: m.balance >= 0 ? P.green : P.red,
              }}
            >
              {m.balance >= 0 ? "+" : ""}₹{Math.abs(m.balance)}
            </Text>
            {!m.isYou && m.balance < 0 && (
              <TouchableOpacity
                style={{
                  backgroundColor: P.greenBg,
                  borderRadius: 8,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                }}
              >
                <Text
                  style={{ fontSize: 9, color: P.green, fontWeight: "600" }}
                >
                  Remind
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
      </View>

      {/* Expense log */}
      <View style={{ marginHorizontal: 14, marginBottom: 16 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "700", color: P.navy }}>
            Expenses
          </Text>
          <TouchableOpacity>
            <Text style={{ fontSize: 11, color: P.coral, fontWeight: "600" }}>
              + Add
            </Text>
          </TouchableOpacity>
        </View>
        {EXPENSES.map((ex) => (
          <View
            key={ex.label}
            style={{
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: P.border,
              borderRadius: 12,
              padding: 10,
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              marginBottom: 8,
            }}
          >
            <Text style={{ fontSize: 22 }}>{ex.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, fontWeight: "600", color: P.text }}>
                {ex.label}
              </Text>
              <Text style={{ fontSize: 9, color: P.muted }}>
                {ex.split} · {ex.date}
              </Text>
            </View>
            <Text style={{ fontSize: 12, fontWeight: "700", color: P.text }}>
              {ex.amount}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
