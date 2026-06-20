import { logOut, selectCurrentUser, setCredentials } from "@/store/authSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

export default function AccountSwitchScreen() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  // Only show biz switch if user has a business account registered
  const hasBizAccount = user?.hasBizAccount ?? false;

  function switchToBusiness() {
    dispatch(
      setCredentials({
        user: { ...user, hasBizAccount: true },
        token: "biz_token_mock",
        userType: "business",
      }),
    );
    router.replace("/(app)/(tabs)/home");
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor={P.navy} />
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
        <View>
          <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>
            Account
          </Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.6)" }}>
            Manage your StayDirect accounts
          </Text>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: P.cream }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16 }}
      >
        {/* Current account */}
        <View
          style={{
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: P.coral,
            borderRadius: 14,
            padding: 14,
            marginBottom: 14,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              marginBottom: 6,
            }}
          >
            <View
              style={{
                width: 46,
                height: 46,
                borderRadius: 23,
                backgroundColor: P.coralBg,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 24 }}>😊</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: "700", color: P.navy }}>
                {user?.name ?? "Aarav Mehta"}
              </Text>
              <Text style={{ fontSize: 11, color: P.muted }}>
                @aarav_travels
              </Text>
            </View>
            <View
              style={{
                backgroundColor: P.coralBg,
                borderRadius: 20,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderWidth: 1.5,
                borderColor: P.coral,
              }}
            >
              <Text style={{ fontSize: 10, color: P.coral, fontWeight: "700" }}>
                ✓ Traveller
              </Text>
            </View>
          </View>
          <View
            style={{ backgroundColor: P.cream2, borderRadius: 8, padding: 8 }}
          >
            <Text style={{ fontSize: 10, color: P.muted }}>
              🏝️ Personal mode · 12 trips · 1,400 followers · ₹1,250 credits
            </Text>
          </View>
        </View>

        {/* Switch to Business */}
        {hasBizAccount ? (
          <TouchableOpacity
            onPress={switchToBusiness}
            style={{
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: P.amber,
              borderRadius: 14,
              padding: 14,
              marginBottom: 14,
            }}
            activeOpacity={0.85}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
                marginBottom: 6,
              }}
            >
              <View
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 23,
                  backgroundColor: P.amberMid,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 24 }}>🏢</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{ fontSize: 12, fontWeight: "700", color: P.navy }}
                >
                  Snow Peak Lodge
                </Text>
                <Text style={{ fontSize: 11, color: P.muted }}>
                  @snowpeak_lodge
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: P.amberMid,
                  borderRadius: 20,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                }}
              >
                <Text
                  style={{
                    fontSize: 10,
                    color: P.amberDark,
                    fontWeight: "600",
                  }}
                >
                  Switch →
                </Text>
              </View>
            </View>
            <View
              style={{
                backgroundColor: P.amberLight,
                borderRadius: 8,
                padding: 8,
              }}
            >
              <Text style={{ fontSize: 10, color: P.amberDark }}>
                🏢 Business mode · 3 listings · 2 pending bookings
              </Text>
            </View>
          </TouchableOpacity>
        ) : (
          <View
            style={{
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: P.border,
              borderRadius: 14,
              padding: 14,
              marginBottom: 14,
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
              <View
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 23,
                  backgroundColor: P.cream2,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 24 }}>🏢</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{ fontSize: 12, fontWeight: "700", color: P.navy }}
                >
                  Business Account
                </Text>
                <Text style={{ fontSize: 11, color: P.muted }}>
                  Not registered yet
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => router.push("/(auth)/biz-signup" as any)}
              style={{
                backgroundColor: P.navy,
                borderRadius: 10,
                padding: 10,
                alignItems: "center",
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: "700", color: "#fff" }}>
                + Register Business Account
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Privacy & settings */}
        <View
          style={{
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: P.border,
            borderRadius: 14,
            overflow: "hidden",
            marginBottom: 14,
          }}
        >
          {[
            {
              icon: "🔔",
              label: "Notification Preferences",
              sub: "Manage push, email alerts",
            },
            { icon: "🌐", label: "Language & Region", sub: "English · India" },
            {
              icon: "🛡️",
              label: "Privacy & Safety",
              sub: "Who can message you, blocked users",
            },
            { icon: "🔐", label: "Account Security", sub: "Password · 2FA" },
          ].map((item, i) => (
            <TouchableOpacity
              key={item.label}
              style={{
                flexDirection: "row",
                alignItems: "center",
                padding: 12,
                borderBottomWidth: i < 3 ? 1 : 0,
                borderBottomColor: P.cream2,
                gap: 12,
              }}
            >
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  backgroundColor: P.cream2,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 16 }}>{item.icon}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{ fontSize: 11, fontWeight: "600", color: P.text }}
                >
                  {item.label}
                </Text>
                <Text style={{ fontSize: 10, color: P.muted, marginTop: 1 }}>
                  {item.sub}
                </Text>
              </View>
              <Text style={{ fontSize: 16, color: P.muted }}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Sign out */}
        <TouchableOpacity
          onPress={() => {
            dispatch(logOut());
            router.replace("/(auth)/signin");
          }}
          style={{
            backgroundColor: P.redBg,
            borderWidth: 1.5,
            borderColor: P.redBg,
            borderRadius: 12,
            padding: 12,
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "600", color: P.red }}>
            Sign Out
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
