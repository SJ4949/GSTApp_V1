import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { C } from "../dashboard/tokens";

const SESSIONS = [
  {
    id: "s1",
    icon: "📱",
    device: "iPhone 15 Pro",
    location: "Shimla, Himachal Pradesh · Active now",
    current: true,
  },
  {
    id: "s2",
    icon: "💻",
    device: "MacBook Pro · Safari",
    location: "Delhi · 2 days ago",
    current: false,
  },
  {
    id: "s3",
    icon: "📱",
    device: "Samsung Galaxy S23",
    location: "Chandigarh · 6 days ago",
    current: false,
  },
];

export default function AccountSecurityScreen() {
  const router = useRouter();
  const [biometric, setBiometric] = useState(true);
  const [sessions, setSessions] = useState(SESSIONS);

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

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.navy }} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <ScrollView
        style={{ flex: 1, backgroundColor: C.cream }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            backgroundColor: C.navy,
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: 18,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={{
                width: 30,
                height: 30,
                borderRadius: 15,
                backgroundColor: "rgba(255,255,255,0.12)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 16, color: "#fff" }}>←</Text>
            </TouchableOpacity>
            <View>
              <Text style={{ fontSize: 17, fontWeight: "700", color: "#fff" }}>
                Account Security
              </Text>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>
                Password, 2FA, active sessions
              </Text>
            </View>
          </View>
        </View>

        <View
          style={{ paddingHorizontal: 16, paddingBottom: 24, paddingTop: 14 }}
        >
          <Text style={secDiv}>Authentication</Text>

          {/* Password */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: C.border,
              borderRadius: 10,
              padding: 12,
              marginBottom: 8,
            }}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
            >
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 9,
                  backgroundColor: C.cream2,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 14 }}>🔑</Text>
              </View>
              <View>
                <Text
                  style={{ fontSize: 12, fontWeight: "500", color: C.text }}
                >
                  Password
                </Text>
                <Text style={{ fontSize: 10, color: C.muted }}>
                  Last changed 45 days ago
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() =>
                Alert.alert(
                  "Change Password",
                  "Enter current and new password.",
                  [{ text: "OK" }],
                )
              }
            >
              <Text style={{ fontSize: 11, color: C.amber, fontWeight: "600" }}>
                Change
              </Text>
            </TouchableOpacity>
          </View>

          {/* 2FA */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: C.border,
              borderRadius: 10,
              padding: 12,
              marginBottom: 8,
            }}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
            >
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 9,
                  backgroundColor: C.cream2,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 14 }}>📲</Text>
              </View>
              <View>
                <Text
                  style={{ fontSize: 12, fontWeight: "500", color: C.text }}
                >
                  Two-Factor Auth (2FA)
                </Text>
                <Text style={{ fontSize: 10, color: C.muted }}>
                  SMS OTP enabled
                </Text>
              </View>
            </View>
            <View
              style={{
                backgroundColor: C.greenBg,
                borderRadius: 20,
                paddingHorizontal: 8,
                paddingVertical: 3,
              }}
            >
              <Text style={{ fontSize: 9, fontWeight: "600", color: C.green }}>
                ON
              </Text>
            </View>
          </View>

          {/* Biometric */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: C.border,
              borderRadius: 10,
              padding: 12,
              marginBottom: 8,
            }}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
            >
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 9,
                  backgroundColor: C.cream2,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 14 }}>🤳</Text>
              </View>
              <View>
                <Text
                  style={{ fontSize: 12, fontWeight: "500", color: C.text }}
                >
                  Biometric Login
                </Text>
                <Text style={{ fontSize: 10, color: C.muted }}>
                  Face ID / Fingerprint
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => setBiometric((p) => !p)}
              style={{
                width: 38,
                height: 22,
                borderRadius: 11,
                backgroundColor: biometric ? C.amber : "#D4C9BE",
                position: "relative",
              }}
            >
              <View
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 9,
                  backgroundColor: "#fff",
                  position: "absolute",
                  top: 2,
                  left: biometric ? 18 : 2,
                }}
              />
            </TouchableOpacity>
          </View>

          {/* Auto-lock */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: C.border,
              borderRadius: 10,
              padding: 12,
              marginBottom: 14,
            }}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
            >
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 9,
                  backgroundColor: C.cream2,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 14 }}>⏱️</Text>
              </View>
              <View>
                <Text
                  style={{ fontSize: 12, fontWeight: "500", color: C.text }}
                >
                  Auto-lock after
                </Text>
                <Text style={{ fontSize: 10, color: C.muted }}>
                  Biometric re-auth timer
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() =>
                Alert.alert(
                  "Auto-lock",
                  "Choose timer: 5 min, 15 min, 30 min, 1 hour.",
                  [{ text: "OK" }],
                )
              }
            >
              <Text style={{ fontSize: 11, fontWeight: "600", color: C.navy }}>
                15 min ›
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={secDiv}>Active Sessions</Text>
          {sessions.map((s) => (
            <View
              key={s.id}
              style={{
                backgroundColor: "#fff",
                borderWidth: 1.5,
                borderColor: C.border,
                borderRadius: 10,
                padding: 11,
                marginBottom: 8,
              }}
            >
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
              >
                <Text style={{ fontSize: 18 }}>{s.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ fontSize: 11, fontWeight: "500", color: C.text }}
                  >
                    {s.device}
                  </Text>
                  <Text style={{ fontSize: 10, color: C.muted }}>
                    {s.location}
                  </Text>
                </View>
                {s.current ? (
                  <View
                    style={{
                      backgroundColor: C.greenBg,
                      borderRadius: 20,
                      paddingHorizontal: 7,
                      paddingVertical: 2,
                    }}
                  >
                    <Text
                      style={{ fontSize: 9, fontWeight: "600", color: C.green }}
                    >
                      Current
                    </Text>
                  </View>
                ) : (
                  <TouchableOpacity onPress={() => revokeSession(s.id)}>
                    <Text
                      style={{ fontSize: 10, fontWeight: "600", color: C.red }}
                    >
                      Revoke
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}

          <TouchableOpacity
            onPress={signOutAll}
            style={{
              width: "100%",
              backgroundColor: C.redBg,
              borderWidth: 1,
              borderColor: "#F0B8B4",
              borderRadius: 10,
              padding: 12,
              alignItems: "center",
              marginTop: 4,
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: "600", color: C.red }}>
              Sign Out of All Other Devices
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const secDiv = {
  fontSize: 10,
  fontWeight: "600" as const,
  letterSpacing: 0.7,
  textTransform: "uppercase" as const,
  color: C.muted,
  marginBottom: 8,
  paddingBottom: 4,
  borderBottomWidth: 1,
  borderBottomColor: C.border,
} as any;
