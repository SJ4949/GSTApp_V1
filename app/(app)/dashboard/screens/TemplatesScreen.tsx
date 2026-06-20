import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { C } from "../tokens";

const AI_CATEGORIES = ["📅 Availability", "💰 Pricing", "🎒 What to bring", "📍 Location", "👥 Group size", "⛑️ Safety"];
const ACTIVE_AI = [true, true, true, false, true, false];

const TEMPLATES = [
  {
    title: "Pricing Enquiry", tag: "Default", tagColor: C.green, tagBg: C.greenBg,
    preview: "Hi {guest_name}! Our {listing_name} rates start from {price} per night/day. Pricing varies by season — would you like me to share the full rate card?",
  },
  {
    title: "Availability Check", tag: "Default", tagColor: C.green, tagBg: C.greenBg,
    preview: "Hello! For {listing_name}, your requested dates ({availability}) are available. Shall I hold them for you?",
  },
  {
    title: "What to Pack – Trek", tag: "Custom", tagColor: C.teal, tagBg: C.tealBg,
    preview: "For the Spiti Valley Trek, please pack: warm layers (min -5°C nights), waterproof jacket, trekking poles, sunscreen SPF50+, and first-aid kit. We provide tents, sleeping bags, and food.",
  },
  {
    title: "Group Booking Discount", tag: "Custom", tagColor: C.teal, tagBg: C.tealBg,
    preview: "Great news! For groups of 8 or more, we offer a 10% group discount on all packages. How many people are in your group?",
  },
];

export default function TemplatesScreen({ onBack }: { onBack: () => void }) {
  const [autoReply, setAutoReply] = useState(true);
  const [aiDraft, setAiDraft] = useState(true);
  const [activeAI, setActiveAI] = useState([...ACTIVE_AI]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false}>
      <View style={{ backgroundColor: C.navy, paddingHorizontal: 16, paddingTop: 48, paddingBottom: 14 }}>
        <TouchableOpacity onPress={onBack} style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(255,255,255,0.12)", alignItems: "center", justifyContent: "center" }}>
            <Text style={{ fontSize: 16, color: "#fff" }}>←</Text>
          </View>
          <View>
            <Text style={{ fontSize: 18, fontWeight: "700", color: "#fff" }}>Quick Reply Templates</Text>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>AI Reply Settings</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* AI Toggles */}
      <View style={{ padding: 10 }}>
        {[
          { label: "AI Auto-Reply", sub: "Responds to FAQs based on listing data", val: autoReply, set: setAutoReply },
          { label: "AI drafts for me to review", sub: "AI suggests, you approve before sending", val: aiDraft, set: setAiDraft },
        ].map((t) => (
          <View key={t.label} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 10, marginBottom: 8 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>{t.label}</Text>
              <Text style={{ fontSize: 10, color: C.muted }}>{t.sub}</Text>
            </View>
            <TouchableOpacity onPress={() => t.set(!t.val)}
              style={{ width: 38, height: 22, borderRadius: 11, backgroundColor: t.val ? C.amber : "#D4C9BE", justifyContent: "center" }}>
              <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: "#fff", position: "absolute", left: t.val ? 18 : 2 }} />
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* AI Categories */}
      <View style={{ paddingHorizontal: 16, marginBottom: 10 }}>
        <Text style={{ fontSize: 10, fontWeight: "600", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>AI Auto-replies active for</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {AI_CATEGORIES.map((cat, i) => (
            <TouchableOpacity key={cat} onPress={() => {
              const next = [...activeAI];
              next[i] = !next[i];
              setActiveAI(next);
            }}
              style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1, borderColor: activeAI[i] ? C.navy : C.border, backgroundColor: activeAI[i] ? C.navy : "#fff", flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Text style={{ fontSize: 10, color: activeAI[i] ? "#fff" : C.text }}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Template count */}
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingBottom: 8 }}>
        <Text style={{ fontSize: 11, color: C.muted }}>Saved templates</Text>
        <Text style={{ fontSize: 11, fontWeight: "600", color: C.navy }}>5 of 10 used · Standard Plan</Text>
      </View>

      {/* Templates */}
      {TEMPLATES.map((tmpl) => (
        <View key={tmpl.title} style={{ marginHorizontal: 16, marginBottom: 7, backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 11 }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 3 }}>
            <Text style={{ fontSize: 12, fontWeight: "600", color: C.text }}>{tmpl.title}</Text>
            <View style={{ backgroundColor: tmpl.tagBg, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 2 }}>
              <Text style={{ fontSize: 8, fontWeight: "600", color: tmpl.tagColor }}>{tmpl.tag}</Text>
            </View>
          </View>
          <Text style={{ fontSize: 10, color: C.muted, lineHeight: 15 }} numberOfLines={2}>{tmpl.preview}</Text>
          <View style={{ flexDirection: "row", gap: 10, marginTop: 7 }}>
            <TouchableOpacity><Text style={{ fontSize: 10, color: C.amber, fontWeight: "500" }}>✏️ Edit</Text></TouchableOpacity>
            <TouchableOpacity><Text style={{ fontSize: 10, color: C.teal, fontWeight: "500" }}>📋 Copy</Text></TouchableOpacity>
            <TouchableOpacity><Text style={{ fontSize: 10, color: C.red, fontWeight: "500" }}>🗑 Delete</Text></TouchableOpacity>
          </View>
        </View>
      ))}

      {/* Add new */}
      <TouchableOpacity style={{ marginHorizontal: 16, marginBottom: 24, borderWidth: 1.5, borderStyle: "dashed", borderColor: C.border, borderRadius: 12, padding: 12, flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#FAFAF8" }}>
        <View style={{ width: 32, height: 32, backgroundColor: C.amberMid, borderRadius: 8, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontSize: 16, color: C.amber }}>+</Text>
        </View>
        <View>
          <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>Create new template</Text>
          <Text style={{ fontSize: 10, color: C.muted }}>5 slots remaining on Standard Plan</Text>
        </View>
      </TouchableOpacity>
    </ScrollView>
  );
}
