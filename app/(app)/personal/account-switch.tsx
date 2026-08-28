import { selectCurrentUser } from "@/store/authSlice";
import { useAppSelector } from "@/store/hooks";
import { useSignOut } from "@/lib/useSignOut";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FieldHeader } from "@/components/ui/FieldHeader";
import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { font, radius, useTheme } from "@/theme";
import { useFieldColors } from "./tokens";

// Settings and sign out used to sit on this screen, which made them look like
// part of switching to a business account. They live on the Account screen
// alongside the other profile destinations now; this screen only switches.

export default function AccountSwitchScreen() {
  const C = useFieldColors();
  const { t } = useTheme();
  const signOut = useSignOut();
  const user = useAppSelector(selectCurrentUser);
  // Only show biz switch if user has a business account registered
  const hasBizAccount = user?.hasBizAccount ?? false;

  // Signing out is destructive and now sits in a list of ordinary rows, so it
  // asks first.
  // Built from the fields the profile actually carries; the line used to read
  // "12 trips · 1,400 followers · ₹1,250 credits" for everyone.
  const personalStats = [
    "Personal mode",
    Number.isFinite(Number(user?.tripsCompleted)) ? `${user?.tripsCompleted} trips` : null,
    Array.isArray(user?.followers)
      ? `${user!.followers.length} followers`
      : Number.isFinite(Number(user?.followers))
        ? `${user?.followers} followers`
        : null,
  ]
    .filter(Boolean)
    .join(" · ");

  function confirmSignOut() {
    Alert.alert("Sign out?", "You'll need to sign in again to use your account.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/(auth)/signin");
        },
      },
    ]);
  }

  function switchToBusiness() {
    // Persona is derived from a real JWT claim issued at login, so switching
    // requires authenticating as the business account (there is no valid
    // client-side token to forge). Send the user to the business sign-in.
    router.push({ pathname: "/(auth)/signin", params: { tab: "business" } } as any);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />
      <FieldHeader title="Account" sub="Manage your accounts" />

      <ScrollView
        style={{ flex: 1, backgroundColor: C.cream }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16 }}
      >
        {/* Current account */}
        <View
          style={{
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: C.coral,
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
                backgroundColor: C.coralBg,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Icon name="person" size={22} color={C.coral} weight="fill" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: "700", color: C.navy }}>
                {user?.name ?? "Aarav Mehta"}
              </Text>
              <Text style={{ fontSize: 11, color: C.muted }}>
                {user?.username ? `@${user.username}` : user?.email ?? ""}
              </Text>
            </View>
            <View
              style={{
                backgroundColor: C.coralBg,
                borderRadius: 20,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderWidth: 1.5,
                borderColor: C.coral,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <Icon name="check" size={9} color={C.coral} weight="bold" />
                <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: C.coral }}>Traveller</Text>
              </View>
            </View>
          </View>
          <View
            style={{ backgroundColor: C.cream2, borderRadius: 8, padding: 8 }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Icon name="person" size={11} color={C.muted} weight="fill" />
              <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: C.muted }}>
                {personalStats}
              </Text>
            </View>
          </View>
        </View>

        {/* Switch to Business */}
        {hasBizAccount ? (
          <TouchableOpacity
            onPress={switchToBusiness}
            style={{
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: C.amber,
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
                  backgroundColor: C.amberMid,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name="company" size={22} color={C.amberDark} weight="fill" />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{ fontSize: 12, fontWeight: "700", color: C.navy }}
                >
                  {user?.businessName ?? "Business account"}
                </Text>
                <Text style={{ fontSize: 11, color: C.muted }}>
                  Tap to switch
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: C.amberMid,
                  borderRadius: 20,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                }}
              >
                <Text
                  style={{
                    fontSize: 10,
                    color: C.amberDark,
                    fontWeight: "600",
                  }}
                >
                  Switch
                </Text>
              </View>
            </View>
            <View
              style={{
                backgroundColor: C.amberLight,
                borderRadius: 8,
                padding: 8,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Icon name="company" size={11} color={C.amberDark} weight="fill" />
                <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: C.amberDark }}>
                  Manage your listings and bookings
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        ) : (
          <View
            style={{
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: C.border,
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
                  backgroundColor: C.cream2,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name="company" size={22} color={C.muted} weight="fill" />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{ fontSize: 12, fontWeight: "700", color: C.navy }}
                >
                  Business Account
                </Text>
                <Text style={{ fontSize: 11, color: C.muted }}>
                  Not registered yet
                </Text>
              </View>
            </View>
            <PressableScale
              onPress={() => router.push("/(auth)/biz-signup" as any)}
              style={{
                flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7,
                backgroundColor: C.ink, borderRadius: radius.md, padding: 11,
              }}
            >
              <Icon name="add" size={13} color="#FFFFFF" weight="bold" />
              <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: "#FFFFFF" }}>
                Register business account
              </Text>
            </PressableScale>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}
