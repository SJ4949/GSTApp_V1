import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useGetDiaryEntriesQuery, useGetItinerariesQuery, useGetPremiumQuery } from "@/store/apiSlice";
import { useSignOut } from "@/lib/useSignOut";
import { FieldHeader } from "@/components/ui/FieldHeader";
import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { font, motion, radius, useTheme } from "@/theme";
import { useFieldColors } from "./tokens";


const ROUTES: Record<string, string> = {
  "post-trip-review": "/(app)/personal/post-trip-review",
  premium: "/(app)/personal/premium",
  "travel-diary": "/(app)/personal/travel-diary",
  "refer-friend": "/(app)/personal/refer-friend",
  "account-switch": "/(app)/personal/account-switch",
  "saved-itineraries": "/(app)/personal/saved-itineraries",
};

// These four used to sit on the account-switch screen, which filed them under
// "switch to business". They are ordinary account destinations, so they belong
// here with the rest.
const SETTINGS_ROWS: { icon: IconName; label: string; sub: string; route: string }[] = [
  { icon: "notifications", label: "Notification Preferences", sub: "Push and email, per event", route: "/(app)/personal/notification-prefs" },
  { icon: "globe", label: "Language & Region", sub: "Language, currency, units", route: "/(app)/personal/language-region" },
  { icon: "shield", label: "Privacy & Safety", sub: "Who can see you and reach you", route: "/(app)/personal/privacy-safety" },
  { icon: "lock", label: "Account Security", sub: "Sign-in and two-factor", route: "/(app)/personal/account-security" },
];

export default function ProfileMoreScreen() {
  const C = useFieldColors();
  const { t } = useTheme();
  const signOut = useSignOut();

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

  // Colour-bearing constants live in the component so they follow the
  // active theme (they were module-level literals before).
  const MENU: { icon: IconName; label: string; sub: string; screen: string; tint: string; bg: string }[] = [
    { icon: "sparkle",   label: "Mango AI Builds",    sub: "AI itinerary builds",     screen: "premium",            tint: C.amberDark, bg: C.amberMid },
    { icon: "map",       label: "Saved Itineraries",  sub: "Your saved plans",        screen: "saved-itineraries",  tint: C.sky,       bg: C.skyBg },
    { icon: "book",      label: "Travel Diary",       sub: "Your entries",            screen: "travel-diary",       tint: C.coralDark, bg: C.coralBg },
    { icon: "reviews",   label: "Reviews & Ratings",  sub: "Leave a review",          screen: "post-trip-review",   tint: C.amberDark, bg: C.amberMid },
    { icon: "crown",     label: "Premium Plans",      sub: "Unlock more features",    screen: "premium",            tint: C.coralDark, bg: C.coralBg },
    { icon: "gift",      label: "Refer a Friend",     sub: "Earn GST Credits",        screen: "refer-friend",       tint: C.green,     bg: C.greenBg },
    { icon: "refresh",   label: "Switch to Business", sub: "Manage your listings",    screen: "account-switch",     tint: C.sky,       bg: C.skyBg },
  ];

  // Every count on this screen is read from the API. The subtitles used to be
  // the literals "2 of 3 used this month", "4 plans" and "3 entries", so a new
  // account saw activity it did not have.
  const { data: diaryData } = useGetDiaryEntriesQuery();
  const { data: itinData } = useGetItinerariesQuery();
  const { data: premiumData } = useGetPremiumQuery();

  const diaryCount: number = (diaryData?.data ?? []).length;
  const itinList: any[] = Array.isArray(itinData?.data) ? itinData.data : [];
  const plan: any = premiumData?.data ?? premiumData ?? {};
  const aiUsed = Number(plan.aiBuildsUsed ?? plan.aiUsed);
  const aiLimit = Number(plan.aiBuildsLimit ?? plan.aiLimit);
  const hasAiQuota = Number.isFinite(aiUsed) && Number.isFinite(aiLimit);

  const subOverride: Record<string, string> = {
    "travel-diary": `${diaryCount} ${diaryCount === 1 ? "entry" : "entries"}`,
    "saved-itineraries": `${itinList.length} ${itinList.length === 1 ? "plan" : "plans"}`,
    ...(hasAiQuota ? { premium: `${aiUsed} of ${aiLimit} used this month` } : {}),
  };
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />
      <FieldHeader title="Account" sub="Plans, settings and your saved work" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
        {/* AI Builds usage card */}
        <Reveal>
          <View style={{ backgroundColor: C.ink, borderRadius: radius.xl, padding: 15, marginBottom: 16 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
                <Icon name="sparkle" size={14} color={C.amber} weight="fill" />
                <Text style={{ fontSize: 13, fontFamily: font.bodyBold, color: "#FFFFFF" }}>AI itinerary usage</Text>
              </View>
              <View style={{ backgroundColor: "rgba(255,255,255,0.14)", borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 3.5 }}>
                <Text style={{ fontSize: 9, fontFamily: font.bodyBold, letterSpacing: 0.5, color: C.amber }}>{String(plan.plan ?? plan.planName ?? "Free").toUpperCase()} PLAN</Text>
              </View>
            </View>
            <View style={{ height: 7, backgroundColor: "rgba(255,255,255,0.12)", borderRadius: 4, marginBottom: 9, overflow: "hidden" }}>
              <View style={{
                width: hasAiQuota && aiLimit > 0 ? `${Math.round(Math.min(1, aiUsed / aiLimit) * 100)}%` : "0%",
                height: "100%", backgroundColor: C.amber, borderRadius: 4,
              }} />
            </View>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: "rgba(255,255,255,0.62)" }}>
                {hasAiQuota ? (
                  <>
                    <Text style={{ fontFamily: font.bodyBold, color: "#FFFFFF", fontVariant: ["tabular-nums"] }}>{aiUsed}</Text>
                    {` of ${aiLimit} builds used this month`}
                  </>
                ) : (
                  "Usage unavailable"
                )}
              </Text>
              <PressableScale
                onPress={() => router.push("/(app)/personal/premium" as any)}
                style={{ flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: C.coral, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6 }}
              >
                <Icon name="crown" size={11} color={t.onAccent} weight="fill" />
                <Text style={{ fontSize: 10.5, fontFamily: font.bodyBold, color: t.onAccent }}>Upgrade</Text>
              </PressableScale>
            </View>
          </View>
        </Reveal>

        {/* Menu list */}
        <View style={{ backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: radius.xl, overflow: "hidden" }}>
          {MENU.map((item, index) => (
            <Reveal key={item.label} delay={motion.stagger * Math.min(index, 6) * 0.5}>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => { if (ROUTES[item.screen]) router.push(ROUTES[item.screen] as any); }}
                style={{ flexDirection: "row", alignItems: "center", padding: 13, borderBottomWidth: index < MENU.length - 1 ? 1 : 0, borderBottomColor: C.cream2, gap: 12 }}
              >
                <View style={{ width: 38, height: 38, borderRadius: radius.md, backgroundColor: item.bg, alignItems: "center", justifyContent: "center" }}>
                  <Icon name={item.icon} size={18} color={item.tint} weight="fill" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontFamily: font.bodySemi, color: C.text }}>{item.label}</Text>
                  <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: C.muted, marginTop: 1.5 }}>{subOverride[item.screen] ?? item.sub}</Text>
                </View>
                <Icon name="forward" size={14} color={t.faint} weight="bold" />
              </TouchableOpacity>
            </Reveal>
          ))}
        </View>

        {/* Settings */}
        <Text style={{
          fontSize: 10, fontFamily: font.bodyBold, letterSpacing: 0.6,
          textTransform: "uppercase", color: C.muted, marginTop: 20, marginBottom: 8, marginLeft: 2,
        }}>
          Settings
        </Text>
        <View style={{ backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: radius.xl, overflow: "hidden" }}>
          {SETTINGS_ROWS.map((item, index) => (
            <Reveal key={item.label} delay={motion.stagger * Math.min(index, 6) * 0.5}>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => router.push(item.route as any)}
                style={{ flexDirection: "row", alignItems: "center", padding: 13, borderBottomWidth: index < SETTINGS_ROWS.length - 1 ? 1 : 0, borderBottomColor: C.cream2, gap: 12 }}
              >
                <View style={{ width: 38, height: 38, borderRadius: radius.md, backgroundColor: C.cream2, alignItems: "center", justifyContent: "center" }}>
                  <Icon name={item.icon} size={18} color={C.muted} weight="fill" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontFamily: font.bodySemi, color: C.text }}>{item.label}</Text>
                  <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: C.muted, marginTop: 1.5 }}>{item.sub}</Text>
                </View>
                <Icon name="forward" size={14} color={t.faint} weight="bold" />
              </TouchableOpacity>
            </Reveal>
          ))}
        </View>

        {/* Sign out — kept apart from the navigation rows above so a
            destructive action is never a mis-tap away from an ordinary one. */}
        <View style={{ backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: radius.xl, overflow: "hidden", marginTop: 20, marginBottom: 8 }}>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={confirmSignOut}
            style={{ flexDirection: "row", alignItems: "center", padding: 13, gap: 12 }}
          >
            <View style={{ width: 38, height: 38, borderRadius: radius.md, backgroundColor: C.redBg, alignItems: "center", justifyContent: "center" }}>
              <Icon name="signout" size={18} color={C.red} weight="fill" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontFamily: font.bodyBold, color: C.red }}>Sign out</Text>
              <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: C.muted, marginTop: 1.5 }}>
                You&apos;ll need to sign in again
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
