// Notification preferences for the personal (traveller) account.
//
// The business account has its own version keyed to listings, payouts and
// guest bookings. A traveller cares about different events, so this screen
// carries traveller wording and writes to the same free-form
// `profile.settings` bag under its own key.

import { FieldHeader } from "@/components/ui/FieldHeader";
import { IconName } from "@/components/ui/Icon";
import { useGetProfileQuery, useUpdateProfileMutation } from "@/store/apiSlice";
import { font, radius } from "@/theme";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, Row, SectionTitle, Toggle, useSettingsBag } from "./components/SettingsKit";
import { useFieldColors } from "./tokens";

type Channel = "push" | "email";
type Item = { id: string; label: string; sub: string; icon: IconName };

const GROUPS: { title: string; items: Item[] }[] = [
  {
    title: "Trips & bookings",
    items: [
      { id: "bookingConfirmed", label: "Booking confirmed", sub: "A host accepts your booking", icon: "done" },
      { id: "bookingReminder", label: "Trip reminders", sub: "Before check-in and check-out", icon: "clock" },
      { id: "bookingChanged", label: "Changes & cancellations", sub: "If a booking is changed or cancelled", icon: "warning" },
    ],
  },
  {
    title: "Groups",
    items: [
      { id: "groupInvite", label: "Group invites", sub: "Someone invites you to a trip group", icon: "groups" },
      { id: "groupRequest", label: "Join requests", sub: "Someone asks to join a group you run", icon: "handshake" },
      { id: "groupMessage", label: "Group messages", sub: "New messages in your groups", icon: "chats" },
    ],
  },
  {
    title: "Messages & social",
    items: [
      { id: "directMessage", label: "Direct messages", sub: "Messages from other travellers", icon: "messages" },
      { id: "newFollower", label: "New followers", sub: "Someone follows your profile", icon: "person" },
    ],
  },
  {
    title: "Discovery",
    items: [
      { id: "priceDrop", label: "Price drops", sub: "Saved stays and treks get cheaper", icon: "money" },
      { id: "seasonAlert", label: "Season alerts", sub: "Best time to visit a saved place", icon: "sun" },
    ],
  },
];

const ALL_ITEMS = GROUPS.flatMap((g) => g.items);

/** Everything on, except the two promotional channels. */
const DEFAULTS: Record<string, Record<Channel, boolean>> = Object.fromEntries(
  ALL_ITEMS.map((i) => [
    i.id,
    i.id === "priceDrop" || i.id === "seasonAlert"
      ? { push: false, email: false }
      : { push: true, email: false },
  ]),
);

export default function NotificationPrefsScreen() {
  const C = useFieldColors();
  const { data: profileData } = useGetProfileQuery();
  const [updateProfile] = useUpdateProfileMutation();

  const [prefs, setPrefs] = useSettingsBag<Record<string, Record<Channel, boolean>>>(
    "personalNotificationPrefs",
    DEFAULTS,
    profileData,
    updateProfile,
  );

  const toggle = (id: string, channel: Channel, value: boolean) => {
    const current = prefs[id] ?? DEFAULTS[id] ?? { push: false, email: false };
    setPrefs({ [id]: { ...current, [channel]: value } } as any);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />
      <FieldHeader title="Notification preferences" sub="Choose what reaches you, and how" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
        {/* Channel legend — the two switches on each row are unlabelled
            otherwise. */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "flex-end",
            gap: 30,
            paddingRight: 4,
            marginBottom: 8,
          }}
        >
          {(["Push", "Email"] as const).map((c) => (
            <Text
              key={c}
              style={{
                fontSize: 9.5,
                fontFamily: font.bodyBold,
                color: C.muted,
                textTransform: "uppercase",
                letterSpacing: 0.6,
                width: 44,
                textAlign: "center",
              }}
            >
              {c}
            </Text>
          ))}
        </View>

        {GROUPS.map((group) => (
          <View key={group.title}>
            <SectionTitle>{group.title}</SectionTitle>
            <Card>
              {group.items.map((item, i) => {
                const p = prefs[item.id] ?? DEFAULTS[item.id];
                return (
                  <Row
                    key={item.id}
                    icon={item.icon}
                    tint={C.coralDark}
                    bg={C.coralBg}
                    label={item.label}
                    sub={item.sub}
                    last={i === group.items.length - 1}
                    right={
                      <View style={{ flexDirection: "row", gap: 30, alignItems: "center" }}>
                        <View style={{ width: 44, alignItems: "center" }}>
                          <Toggle value={p.push} onChange={(v) => toggle(item.id, "push", v)} />
                        </View>
                        <View style={{ width: 44, alignItems: "center" }}>
                          <Toggle value={p.email} onChange={(v) => toggle(item.id, "email", v)} />
                        </View>
                      </View>
                    }
                  />
                );
              })}
            </Card>
          </View>
        ))}

        <View
          style={{
            backgroundColor: C.cream2,
            borderRadius: radius.md,
            padding: 11,
            marginBottom: 10,
          }}
        >
          <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: C.muted, lineHeight: 16 }}>
            Changes save as you make them. Turning off push here stops
            in-app alerts; your device settings control whether the app can
            notify you at all.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
