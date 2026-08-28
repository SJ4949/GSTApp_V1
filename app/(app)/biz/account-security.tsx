import { SectionLabel, Switch } from "@/components/ui/FormKit";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { font, motion, radius, space, useTheme } from "@/theme";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AccountSecurityScreen() {
  const router = useRouter();
  const { t } = useTheme();
  const [biometric, setBiometric] = useState(true);

  function revokeSession(id: string) {
    Alert.alert(
      "Revoke Session",
      "Remove this device from your active sessions?",
      [
        { text: "Cancel" },
        {
          text: "Revoke",
          style: "destructive",
          onPress: () => setSessions((p) => p.filter((s) => s.id !== id)),
        },
      ],
    );
  }

  function signOutAll() {
    Alert.alert(
      "Sign Out All",
      "This will sign you out of all other devices. Continue?",
      [{ text: "Cancel" }, { text: "Sign Out All", style: "destructive" }],
    );
  }

  /** Icon + label + sub on the left, caller-supplied control on the right. */
  function SecurityRow({
    icon,
    title,
    sub,
    right,
    marginBottom = 8,
  }: {
    icon: IconName;
    title: string;
    sub: string;
    right: React.ReactNode;
    marginBottom?: number;
  }) {
    return (
      <GlassCard
        padded={false}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          padding: 12,
          marginBottom,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1 }}>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: radius.sm,
              backgroundColor: t.accentDim,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name={icon} size={16} color={t.accent} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontFamily: font.bodySemi, color: t.text }}>{title}</Text>
            <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>{sub}</Text>
          </View>
        </View>
        {right}
      </GlassCard>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#101A30" }} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <ScrollView style={{ flex: 1, backgroundColor: t.ground }} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Account Security"
          subtitle="Password, 2FA, active sessions"
          onBack={() => router.back()}
        />

        <View style={{ paddingHorizontal: space.lg, paddingBottom: 24, paddingTop: 14 }}>
          <Reveal>
            <SectionLabel>Authentication</SectionLabel>

            {/* Password */}
            <SecurityRow
              icon="key"
              title="Password"
              sub="Last changed 3 months ago"
              right={
                <TouchableOpacity
                  onPress={() =>
                    Alert.alert("Change Password", "You'll receive an OTP to confirm.", [
                      { text: "OK" },
                    ])
                  }
                >
                  <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.accent }}>
                    Change
                  </Text>
                </TouchableOpacity>
              }
            />

            {/* 2FA */}
            <SecurityRow
              icon="shield"
              title="Two-Factor Auth (2FA)"
              sub="SMS OTP enabled"
              right={
                <View
                  style={{
                    backgroundColor: t.okDim,
                    borderRadius: radius.pill,
                    paddingHorizontal: 9,
                    paddingVertical: 3,
                  }}
                >
                  <Text style={{ fontSize: 9, fontFamily: font.bodyBold, color: t.ok }}>ON</Text>
                </View>
              }
            />

            {/* Biometric */}
            <SecurityRow
              icon="fingerprint"
              title="Biometric Login"
              sub="Face ID / Fingerprint"
              right={<Switch value={biometric} onChange={setBiometric} />}
            />

            {/* Auto-lock */}
            <SecurityRow
              icon="clock"
              title="Auto-lock after"
              sub="Biometric re-auth timer"
              marginBottom={14}
              right={
                <TouchableOpacity
                  onPress={() =>
                    Alert.alert("Auto-lock", "Choose timer: 5 min, 15 min, 30 min, 1 hour.", [
                      { text: "OK" },
                    ])
                  }
                >
                  <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.text }}>
                    15 min ›
                  </Text>
                </TouchableOpacity>
              }
            />
          </Reveal>

          <Reveal delay={motion.stagger}>
            <SectionLabel>Active Sessions</SectionLabel>
            <GlassCard padded={false} style={{ padding: 14, alignItems: "center" }}>
              <Icon name="lock" size={20} color={t.muted} />
              <Text
                style={{
                  fontSize: 11,
                  fontFamily: font.bodyMedium,
                  color: t.muted,
                  textAlign: "center",
                  marginTop: 6,
                }}
              >
                Active session management is coming soon.{"\n"}You can sign out from the Profile
                screen to end this session.
              </Text>
            </GlassCard>
          </Reveal>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
