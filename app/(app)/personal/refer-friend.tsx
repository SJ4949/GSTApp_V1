import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Alert, Clipboard, ScrollView, Share, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const CODE = "AARAV25";

const SHARE_CHANNELS = [
  { icon: "💬", label: "WhatsApp" },
  { icon: "✈️", label: "Telegram" },
  { icon: "📸", label: "Instagram" },
  { icon: "📱", label: "SMS" },
  { icon: "📤", label: "More" },
];

const CREDIT_REWARDS = [
  { icon: "🤖", value: "5 AI Builds", sub: "You earn" },
  { icon: "📦", value: "2 GB Storage", sub: "You earn" },
  { icon: "👥", value: "+5 Groups", sub: "You earn" },
];

const WALLET_TILES = [
  { value: "35 AI builds", sub: "redeemable" },
  { value: "14 GB storage", sub: "redeemable" },
  { value: "+35 groups", sub: "redeemable" },
];

const REFERRALS = [
  { initials: "PD", bg: P.lilacBg, color: P.lilac, name: "priya.dst", sub: "Signed up Jun 5 · Credits awarded", status: "complete" },
  { initials: "SM", bg: P.amberMid, color: P.amberDark, name: "saurav_m", sub: "Link shared · Awaiting signup", status: "pending" },
];

export default function ReferFriendScreen() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    Clipboard.setString(CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async (channel?: string) => {
    try {
      await Share.share({
        message: `Join me on GST — India's travel app! Use my code ${CODE} when signing up and we both get free AI builds + storage. 🐒🌴\nhttps://gst.app/join?ref=${CODE}`,
        title: "Join GST with my referral code",
      });
    } catch {
      Alert.alert("Unable to share right now.");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: P.coral }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={P.coral} />

      {/* Header */}
      <View style={{ backgroundColor: P.coral, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 14, flexDirection: "row", alignItems: "center", gap: 10 }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
        </TouchableOpacity>
        <View>
          <Text style={{ fontSize: 15, fontWeight: "700", color: "#fff" }}>Refer a Friend</Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.65)" }}>Earn GST Credits for every referral</Text>
        </View>
      </View>

      <ScrollView style={{ flex: 1, backgroundColor: P.cream }} showsVerticalScrollIndicator={false}>

        {/* ── Refer card (coral gradient) ── */}
        <View style={{ margin: 14, backgroundColor: P.coral, borderRadius: 16, padding: 16, alignItems: "center" }}>
          <Text style={{ fontSize: 40, marginBottom: 6 }}>🐒🌴</Text>
          <Text style={{ fontSize: 15, fontWeight: "800", color: "#fff", marginBottom: 4 }}>Mango says: Share the adventure!</Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.8)", textAlign: "center", lineHeight: 15, marginBottom: 12 }}>
            Invite friends to GST. When they sign up using your code, you both earn GST Credits — spend them on AI itinerary builds, extra storage, or more group slots!
          </Text>

          {/* Referral code box */}
          <View style={{ width: "100%", backgroundColor: "rgba(255,255,255,0.18)", borderWidth: 1.5, borderColor: "rgba(255,255,255,0.3)",
            borderRadius: 10, padding: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <Text style={{ fontSize: 22, fontWeight: "900", color: "#fff", letterSpacing: 3 }}>{CODE}</Text>
            <TouchableOpacity onPress={handleCopy}
              style={{ backgroundColor: "rgba(255,255,255,0.25)", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 }}>
              <Text style={{ fontSize: 11, fontWeight: "700", color: "#fff" }}>{copied ? "✓ Copied!" : "📋 Copy"}</Text>
            </TouchableOpacity>
          </View>

          {/* Share channel icons */}
          <View style={{ flexDirection: "row", gap: 10, marginBottom: 14 }}>
            {SHARE_CHANNELS.map((ch) => (
              <TouchableOpacity key={ch.label} onPress={() => handleShare(ch.label)}
                style={{ alignItems: "center", gap: 3 }}>
                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.2)",
                  alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontSize: 18 }}>{ch.icon}</Text>
                </View>
                <Text style={{ fontSize: 8, color: "rgba(255,255,255,0.7)" }}>{ch.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Credits breakdown */}
          <View style={{ width: "100%", backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 12, padding: 10 }}>
            <Text style={{ fontSize: 10, fontWeight: "700", color: "rgba(255,255,255,0.9)", textAlign: "center", marginBottom: 8 }}>
              GST Credits you earn per referral
            </Text>
            <View style={{ flexDirection: "row", gap: 6 }}>
              {CREDIT_REWARDS.map((r) => (
                <View key={r.value} style={{ flex: 1, backgroundColor: "rgba(255,255,255,0.15)", borderRadius: 10, padding: 8, alignItems: "center" }}>
                  <Text style={{ fontSize: 16, marginBottom: 3 }}>{r.icon}</Text>
                  <Text style={{ fontSize: 10, fontWeight: "700", color: "#fff" }}>{r.value}</Text>
                  <Text style={{ fontSize: 8, color: "rgba(255,255,255,0.6)" }}>{r.sub}</Text>
                </View>
              ))}
            </View>
            <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.55)", textAlign: "center", marginTop: 6 }}>
              Friend gets 2 AI Builds + 1 GB on signup · Credits valid 6 months
            </Text>
          </View>
        </View>

        {/* ── How it works ── */}
        <View style={{ paddingHorizontal: 16 }}>
          <View style={{ borderBottomWidth: 1, borderBottomColor: P.border, paddingBottom: 4, marginBottom: 10 }}>
            <Text style={{ fontSize: 10, fontWeight: "600", letterSpacing: 0.7, textTransform: "uppercase", color: P.muted }}>
              How it works
            </Text>
          </View>

          <View style={{ gap: 10, marginBottom: 12 }}>
            {[
              `Share your code ${CODE} with a friend via any platform.`,
              "Friend signs up using your code — referral is instantly marked complete.",
              "GST Credits are added to your account instantly. Redeem for AI builds, storage, or group slots!",
            ].map((text, i) => (
              <View key={i} style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
                <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: P.coral,
                  alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Text style={{ fontSize: 11, fontWeight: "700", color: "#fff" }}>{i + 1}</Text>
                </View>
                <Text style={{ fontSize: 11, color: P.text, flex: 1, lineHeight: 16 }}>{text}</Text>
              </View>
            ))}
          </View>

          {/* Green tip */}
          <View style={{ backgroundColor: P.greenBg, borderRadius: 10, padding: 11, flexDirection: "row", gap: 8, marginBottom: 14 }}>
            <Text style={{ fontSize: 14 }}>💡</Text>
            <Text style={{ fontSize: 10, color: P.green, lineHeight: 15, flex: 1 }}>
              Referral is marked complete the moment your friend creates a GST account — no booking required!
            </Text>
          </View>

          {/* ── Credits wallet ── */}
          <View style={{ backgroundColor: P.navy, borderRadius: 14, padding: 14, marginBottom: 14 }}>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", marginBottom: 4 }}>Your GST Credits wallet</Text>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <Text style={{ fontSize: 20, fontWeight: "700", color: P.amber }}>147 Credits</Text>
              <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.4)" }}>from 7 referrals</Text>
            </View>
            <View style={{ flexDirection: "row", gap: 6 }}>
              {WALLET_TILES.map((t) => (
                <View key={t.value} style={{ flex: 1, backgroundColor: "rgba(255,255,255,0.08)", borderRadius: 8, padding: 8, alignItems: "center" }}>
                  <Text style={{ fontSize: 10, fontWeight: "600", color: "#fff" }}>{t.value}</Text>
                  <Text style={{ fontSize: 8, color: "rgba(255,255,255,0.4)", marginTop: 1 }}>{t.sub}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* ── Referral history ── */}
          <View style={{ borderBottomWidth: 1, borderBottomColor: P.border, paddingBottom: 4, marginBottom: 10 }}>
            <Text style={{ fontSize: 10, fontWeight: "600", letterSpacing: 0.7, textTransform: "uppercase", color: P.muted }}>
              Your referrals (7)
            </Text>
          </View>
          <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: P.border, borderRadius: 12, overflow: "hidden", marginBottom: 20 }}>
            {REFERRALS.map((r, i) => (
              <View key={r.name} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between",
                padding: 10, borderBottomWidth: i < REFERRALS.length - 1 ? 1 : 0, borderBottomColor: P.cream2 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: r.bg,
                    alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 10, fontWeight: "600", color: r.color }}>{r.initials}</Text>
                  </View>
                  <View>
                    <Text style={{ fontSize: 11, fontWeight: "500", color: P.text }}>{r.name}</Text>
                    <Text style={{ fontSize: 9, color: P.muted }}>{r.sub}</Text>
                  </View>
                </View>
                <View style={{
                  backgroundColor: r.status === "complete" ? P.greenBg : P.amberMid,
                  borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3,
                }}>
                  <Text style={{ fontSize: 8, fontWeight: "600", color: r.status === "complete" ? P.green : P.amberDark }}>
                    {r.status === "complete" ? "✓ Complete" : "⏳ Pending"}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

      </ScrollView>

      {/* Sticky CTA */}
      <View style={{ padding: 12, backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: P.border }}>
        <TouchableOpacity onPress={() => handleShare()}
          style={{ backgroundColor: P.coral, borderRadius: 12, padding: 13, alignItems: "center" }}
          activeOpacity={0.85}>
          <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>↗ Share Your Referral Code</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
