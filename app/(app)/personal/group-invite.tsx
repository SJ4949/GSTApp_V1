import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

export default function GroupInviteScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={P.lilac} />
      <View
        style={{
          backgroundColor: P.lilac,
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
        <View>
          <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>
            Invite to Group
          </Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.65)" }}>
            Manali Explorers
          </Text>
        </View>
      </View>
      <ScrollView
        style={{ flex: 1, backgroundColor: P.cream }}
        showsVerticalScrollIndicator={false}
      >
        {/* Group ID card */}
        <View
          style={{
            margin: 14,
            backgroundColor: P.navy,
            borderRadius: 14,
            padding: 14,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontSize: 10,
              color: "rgba(255,255,255,0.5)",
              marginBottom: 6,
            }}
          >
            Group ID
          </Text>
          <Text
            style={{
              fontSize: 28,
              fontWeight: "900",
              color: P.amber,
              letterSpacing: 4,
              marginBottom: 6,
            }}
          >
            MNL-7X4Q
          </Text>
          <Text
            style={{
              fontSize: 10,
              color: "rgba(255,255,255,0.6)",
              textAlign: "center",
              marginBottom: 12,
            }}
          >
            Share this code — others can enter it to send a join request
          </Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {["📋 Copy Code", "🔗 Copy Link", "↗ Share"].map((btn) => (
              <TouchableOpacity
                key={btn}
                style={{
                  flex: 1,
                  backgroundColor: "rgba(255,255,255,0.15)",
                  borderRadius: 8,
                  padding: 8,
                  alignItems: "center",
                }}
              >
                <Text
                  style={{ fontSize: 10, color: "#fff", fontWeight: "600" }}
                >
                  {btn}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        {/* Share channels */}
        <View style={{ marginHorizontal: 14, marginBottom: 14 }}>
          <Text
            style={{
              fontSize: 11,
              fontWeight: "700",
              color: P.navy,
              marginBottom: 10,
            }}
          >
            Share via
          </Text>
          <View
            style={{ flexDirection: "row", justifyContent: "center", gap: 16 }}
          >
            {[
              ["💬", "WhatsApp"],
              ["✈️", "Telegram"],
              ["📸", "Instagram"],
              ["📤", "Other"],
            ].map(([icon, label]) => (
              <View key={label} style={{ alignItems: "center", gap: 4 }}>
                <View
                  style={{
                    width: 48,
                    height: 48,
                    backgroundColor: P.cream2,
                    borderRadius: 14,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ fontSize: 24 }}>{icon}</Text>
                </View>
                <Text style={{ fontSize: 9, color: P.muted }}>{label}</Text>
              </View>
            ))}
          </View>
        </View>
        {/* Add from followers */}
        <View style={{ marginHorizontal: 14, marginBottom: 14 }}>
          <Text
            style={{
              fontSize: 11,
              fontWeight: "700",
              color: P.navy,
              marginBottom: 8,
            }}
          >
            Add from your followers
          </Text>
          <View
            style={{
              backgroundColor: P.cream2,
              borderRadius: 20,
              padding: 9,
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              marginBottom: 10,
            }}
          >
            <Text style={{ fontSize: 12, color: P.muted }}>🔍</Text>
            <Text style={{ fontSize: 11, color: "#B8AFA6" }}>
              Search followers…
            </Text>
          </View>
          {[
            {
              initials: "RS",
              bg: P.lilacBg,
              color: P.lilac,
              name: "rohan_adventures",
              sub: "Delhi · 🏔️ Adventure · Mutual follower",
              invited: false,
            },
            {
              initials: "NK",
              bg: P.coralBg,
              color: P.coral,
              name: "neha_k_travels",
              sub: "Mumbai · 🏖️ Beach · Following",
              invited: false,
            },
            {
              initials: "KP",
              bg: P.greenBg,
              color: P.green,
              name: "karan.peaks",
              sub: "Bangalore · 🌿 Nature · Follower",
              invited: true,
            },
          ].map((f) => (
            <View
              key={f.name}
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "#fff",
                borderWidth: 1.5,
                borderColor: P.border,
                borderRadius: 12,
                padding: 10,
                gap: 10,
                marginBottom: 8,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: f.bg,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{ fontSize: 12, fontWeight: "700", color: f.color }}
                >
                  {f.initials}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{ fontSize: 11, fontWeight: "600", color: P.text }}
                >
                  {f.name}
                </Text>
                <Text style={{ fontSize: 10, color: P.muted }}>{f.sub}</Text>
              </View>
              <TouchableOpacity
                style={{
                  backgroundColor: f.invited ? P.cream2 : P.greenBg,
                  borderRadius: 8,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                }}
              >
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: "600",
                    color: f.invited ? P.muted : P.green,
                  }}
                >
                  {f.invited ? "Invited ✓" : "+ Invite"}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
        <View
          style={{
            marginHorizontal: 14,
            marginBottom: 20,
            backgroundColor: P.lilacBg,
            borderWidth: 1,
            borderColor: P.lilacLight,
            borderRadius: 10,
            padding: 10,
            flexDirection: "row",
            gap: 8,
          }}
        >
          <Text style={{ fontSize: 14 }}>ℹ️</Text>
          <Text
            style={{ fontSize: 10, color: P.lilac, lineHeight: 15, flex: 1 }}
          >
            Only users who meet the group criteria (Co-ed · 25–35 · Adventure)
            will be allowed to join.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
