import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const QUICK_CHIPS = [
  "📋 Build itinerary",
  "👥 Find a group",
  "🏨 Find hotels",
  "🎒 Packing list",
  "📜 Visa info",
  "💰 Budget",
  "🌤️ Weather",
];

type Message = {
  id: string;
  from: "mango" | "user";
  text: string;
  time: string;
  isList?: boolean;
  list?: string[];
  navButton?: { label: string; screen: string };
};

const INITIAL_MESSAGES: Message[] = [
  {
    id: "m1",
    from: "mango",
    text: "Hey bestie! 🌴 I'm Mango — your AI travel guide. Ask me anything about travel, or let me help you plan, book, or find groups!",
    time: "10:30 AM",
  },
  {
    id: "m2",
    from: "user",
    text: "Help me plan a trip to Manali!",
    time: "10:31 AM",
  },
  {
    id: "m3",
    from: "mango",
    text: "Ooh Manali! 🏔️ Great pick! Your trip is in 7 days — I've updated your itinerary with the latest road conditions. Rohtang Pass now requires a permit. Want me to open your plan?",
    time: "10:31 AM",
    navButton: { label: "📋 View my trip plan →", screen: "/(app)/personal/ai-planner" },
  },
  {
    id: "m4",
    from: "user",
    text: "What should I pack for June snow?",
    time: "10:32 AM",
  },
  {
    id: "m5",
    from: "mango",
    text: "For June in Manali you'll need:",
    time: "10:32 AM",
    isList: true,
    list: [
      "Thermal innerwear (2 sets)",
      "Waterproof jacket & trousers",
      "Sunscreen SPF 50+",
      "Trekking poles (rent at site)",
      "First-aid kit",
    ],
    navButton: { label: "🎒 See full packing list →", screen: "/(app)/personal/mango-packing" },
  },
];

// Navigation destinations Mango can route to
const NAV_MAP: Record<string, string> = {
  home: "/(app)/(personal-tabs)/home",
  plan: "/(app)/(personal-tabs)/plan",
  groups: "/(app)/(personal-tabs)/groups",
  profile: "/(app)/(personal-tabs)/profile",
  notifications: "/(app)/personal/notifications",
  "ai-planner": "/(app)/personal/ai-planner",
  "group-discovery": "/(app)/personal/group-discovery",
  "search-discover": "/(app)/personal/search-discover",
  "mango-packing": "/(app)/personal/mango-packing",
};

export default function MangoChatScreen() {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState("");

  const handleChip = (chip: string) => {
    const text = chip.replace(/^[^\s]+\s/, "");
    const reply: Message = {
      id: `u_${Date.now()}`,
      from: "user",
      text: chip,
      time: "Now",
    };

    let mangoReply: Message = {
      id: `m_${Date.now() + 1}`,
      from: "mango",
      text: `Sure! Let me help you with ${text.toLowerCase()}. Here's what I found for your Manali trip.`,
      time: "Now",
    };

    if (chip.includes("Find a group")) {
      mangoReply = {
        ...mangoReply,
        text: "I found some great travel groups for Manali! Check these out and join one that fits your vibe.",
        navButton: { label: "👥 Browse groups →", screen: "/(app)/personal/group-discovery" },
      };
    } else if (chip.includes("Build itinerary")) {
      mangoReply = {
        ...mangoReply,
        text: "Let's build your perfect Manali itinerary! Head to the Plan screen and I'll guide you through it.",
        navButton: { label: "🗺️ Go to Plan →", screen: "/(app)/(personal-tabs)/plan" },
      };
    } else if (chip.includes("Packing list")) {
      mangoReply = {
        ...mangoReply,
        text: "Your Manali packing list is ready with 18 items based on Jun weather.",
        navButton: { label: "🎒 View packing list →", screen: "/(app)/personal/mango-packing" },
      };
    }

    setMessages((prev) => [...prev, reply, mangoReply]);
  };

  const handleSend = () => {
    const text = inputText.trim();
    if (!text) return;
    const userMsg: Message = { id: `u_${Date.now()}`, from: "user", text, time: "Now" };
    const mangoReply: Message = {
      id: `m_${Date.now() + 1}`,
      from: "mango",
      text: `Got it! Let me look into "${text}" for your Manali trip.`,
      time: "Now",
    };
    setMessages((prev) => [...prev, userMsg, mangoReply]);
    setInputText("");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: P.coral }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={P.coral} />
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: "#fff" }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Header — gradient coral/amber like HTML Screen 3 */}
        <View
          style={{
            paddingHorizontal: 16,
            paddingVertical: 12,
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            backgroundColor: P.coral,
          }}
        >
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
          </TouchableOpacity>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: "rgba(255,255,255,0.2)",
              borderWidth: 2,
              borderColor: "rgba(255,255,255,0.4)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 22 }}>🐒</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 15, fontWeight: "800", color: "#fff" }}>Mango</Text>
            <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.65)" }}>
              Your AI travel buddy
            </Text>
            <View style={{ backgroundColor: "rgba(255,255,255,0.25)", borderRadius: 20, paddingHorizontal: 7, paddingVertical: 2, marginTop: 2, alignSelf: "flex-start" }}>
              <Text style={{ fontSize: 8, fontWeight: "700", color: "#fff" }}>🥥 Online & ready to help</Text>
            </View>
          </View>
          <TouchableOpacity>
            <Text style={{ fontSize: 13, color: "rgba(255,255,255,0.8)" }}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Info tip */}
        <View style={{ backgroundColor: P.amberLight, paddingHorizontal: 12, paddingVertical: 8, flexDirection: "row", gap: 6 }}>
          <Text style={{ fontSize: 12 }}>💡</Text>
          <Text style={{ fontSize: 10, color: "#8B6A3A", flex: 1, lineHeight: 15 }}>
            Mango can also <Text style={{ fontWeight: "700" }}>find travel groups</Text>, recommend <Text style={{ fontWeight: "700" }}>businesses</Text>, and <Text style={{ fontWeight: "700" }}>navigate</Text> to any screen for you.
          </Text>
        </View>

        {/* Chat messages */}
        <ScrollView
          style={{ flex: 1, backgroundColor: P.cream }}
          contentContainerStyle={{ padding: 12, gap: 10 }}
        >
          {messages.map((msg) => (
            <View
              key={msg.id}
              style={{ alignItems: msg.from === "user" ? "flex-end" : "flex-start" }}
            >
              {msg.from === "mango" ? (
                <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 6, maxWidth: "88%" }}>
                  <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: "#F4A33A", alignItems: "center", justifyContent: "center", marginBottom: 4 }}>
                    <Text style={{ fontSize: 12 }}>🐒</Text>
                  </View>
                  <View
                    style={{
                      flex: 1,
                      backgroundColor: "#fff",
                      borderWidth: 1.5,
                      borderColor: P.border,
                      borderRadius: 12,
                      borderTopLeftRadius: 3,
                      padding: 10,
                    }}
                  >
                    <Text style={{ fontSize: 10, fontWeight: "800", color: P.coral, marginBottom: 4 }}>Mango</Text>
                    <Text style={{ fontSize: 11, color: P.text, lineHeight: 16 }}>{msg.text}</Text>
                    {msg.isList && msg.list && (
                      <View style={{ marginTop: 8, gap: 5 }}>
                        {msg.list.map((item) => (
                          <View key={item} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                            <View style={{ width: 14, height: 14, borderRadius: 3, backgroundColor: P.greenBg, borderWidth: 1, borderColor: P.green, alignItems: "center", justifyContent: "center" }}>
                              <Text style={{ fontSize: 8, color: P.green }}>✓</Text>
                            </View>
                            <Text style={{ fontSize: 10, color: P.text }}>{item}</Text>
                          </View>
                        ))}
                        <Text style={{ fontSize: 9, color: P.muted, marginTop: 2 }}>+13 more items</Text>
                      </View>
                    )}
                    {msg.navButton && (
                      <TouchableOpacity
                        onPress={() => router.push(msg.navButton!.screen as any)}
                        style={{ marginTop: 10, backgroundColor: P.coralBg, borderWidth: 1.5, borderColor: P.coralLight, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 }}
                      >
                        <Text style={{ fontSize: 11, fontWeight: "700", color: P.coral }}>{msg.navButton.label}</Text>
                      </TouchableOpacity>
                    )}
                    <Text style={{ fontSize: 8, color: P.muted, marginTop: 4 }}>{msg.time}</Text>
                  </View>
                </View>
              ) : (
                <View
                  style={{
                    maxWidth: "80%",
                    backgroundColor: P.coral,
                    borderRadius: 12,
                    borderTopRightRadius: 3,
                    padding: 10,
                  }}
                >
                  <Text style={{ fontSize: 11, color: "#fff", lineHeight: 16 }}>{msg.text}</Text>
                  <Text style={{ fontSize: 8, color: "rgba(255,255,255,0.6)", marginTop: 4 }}>{msg.time}</Text>
                </View>
              )}
            </View>
          ))}
        </ScrollView>

        {/* Quick chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 10, gap: 6, paddingVertical: 5, alignItems: "center" }}
          style={{ backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: P.border, maxHeight: 36 }}
        >
          {QUICK_CHIPS.map((chip) => (
            <TouchableOpacity
              key={chip}
              onPress={() => handleChip(chip)}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 20,
                backgroundColor: "#fff",
                borderWidth: 1.5,
                borderColor: P.border,
              }}
            >
              <Text style={{ fontSize: 10, color: P.text }}>{chip}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Input row */}
        <View
          style={{
            flexDirection: "row",
            paddingHorizontal: 10,
            paddingVertical: 8,
            gap: 8,
            alignItems: "center",
            backgroundColor: "#fff",
            borderTopWidth: 1,
            borderTopColor: P.border,
          }}
        >
          <TextInput
            placeholder="Ask Mango anything…"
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
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
