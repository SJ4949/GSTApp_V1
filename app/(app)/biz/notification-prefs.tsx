import { GlassCard } from "@/components/ui/GlassCard";
import { Icon, IconName } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { useGetProfileQuery, useUpdateProfileMutation } from "@/store/apiSlice";
import { font, motion, radius, space, useTheme } from "@/theme";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type PrefItem = {
  id: string;
  title: string;
  sub?: string;
  push: boolean;
  email: boolean;
};
type Group = { header: string; icon: IconName; items: PrefItem[] };

const GROUPS: Group[] = [
  {
    header: "Bookings",
    icon: "calendar",
    items: [
      {
        id: "new_booking",
        title: "New Booking Request",
        sub: "When a guest books your listing",
        push: true,
        email: true,
      },
      { id: "confirmed", title: "Booking Confirmed", push: true, email: true },
      { id: "cancelled", title: "Booking Cancelled", push: true, email: false },
      { id: "dispute", title: "Dispute Raised", push: true, email: true },
    ],
  },
  {
    header: "Listings & Documents",
    icon: "hotel",
    items: [
      {
        id: "listing_appr",
        title: "Listing Approved",
        push: true,
        email: true,
      },
      {
        id: "doc_expiry",
        title: "Document Expiring Soon",
        sub: "30 days before expiry",
        push: true,
        email: true,
      },
      { id: "new_review", title: "New Review", push: true, email: false },
    ],
  },
  {
    header: "Payouts & Plan",
    icon: "card",
    items: [
      { id: "payout", title: "Payout Processed", push: true, email: true },
      {
        id: "renew",
        title: "Subscription Renewing",
        sub: "7 days before renewal",
        push: true,
        email: true,
      },
    ],
  },
];

export default function NotificationPrefsScreen() {
  const router = useRouter();
  const { t } = useTheme();
  const [prefs, setPrefs] = useState<
    Record<string, { push: boolean; email: boolean }>
  >(() => {
    const m: Record<string, { push: boolean; email: boolean }> = {};
    GROUPS.forEach((g) =>
      g.items.forEach((i) => {
        m[i.id] = { push: i.push, email: i.email };
      }),
    );
    return m;
  });

  const { data: profileData } = useGetProfileQuery();
  const [updateProfile] = useUpdateProfileMutation();

  // Hydrate saved toggles from settings.notificationPrefs.
  useEffect(() => {
    const saved = profileData?.data?.settings?.notificationPrefs;
    if (saved) setPrefs((p) => ({ ...p, ...saved }));
  }, [profileData]);

  function toggle(id: string, channel: "push" | "email") {
    setPrefs((p) => {
      const next = { ...p, [id]: { ...p[id], [channel]: !p[id][channel] } };
      // Persist each change immediately — the screen has no Save button.
      updateProfile({ settings: { notificationPrefs: next } });
      return next;
    });
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#101A30" }} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <ScrollView style={{ flex: 1, backgroundColor: t.ground }} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Notifications"
          subtitle="Push & email per event type"
          onBack={() => router.back()}
        />

        <View style={{ paddingHorizontal: space.lg, paddingBottom: 24, paddingTop: 14 }}>
          {/* Column headers */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "flex-end",
              gap: 10,
              paddingBottom: 4,
              borderBottomWidth: 1,
              borderBottomColor: t.lineSoft,
              marginBottom: 10,
            }}
          >
            {["Push", "Email"].map((ch) => (
              <Text
                key={ch}
                style={{
                  fontSize: 9,
                  fontFamily: font.bodyBold,
                  letterSpacing: 1,
                  textTransform: "uppercase",
                  color: t.heading,
                  width: 46,
                  textAlign: "center",
                }}
              >
                {ch}
              </Text>
            ))}
          </View>

          {GROUPS.map((g, gi) => (
            <Reveal key={g.header} delay={motion.stagger * (gi * 0.5)}>
              <GlassCard padded={false} style={{ overflow: "hidden", marginBottom: 10 }}>
                <View
                  style={{
                    backgroundColor: t.accentDim,
                    borderBottomWidth: 1,
                    borderBottomColor: t.lineSoft,
                    paddingHorizontal: 12,
                    paddingVertical: 10,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 7,
                  }}
                >
                  <Icon name={g.icon} size={14} color={t.accent} />
                  <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.text }}>
                    {g.header}
                  </Text>
                </View>
                {g.items.map((item, ii) => {
                  const p = prefs[item.id];
                  return (
                    <View
                      key={item.id}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingHorizontal: 12,
                        paddingVertical: 9,
                        borderBottomWidth: ii < g.items.length - 1 ? 1 : 0,
                        borderBottomColor: t.lineSoft,
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 11, fontFamily: font.bodySemi, color: t.text }}>
                          {item.title}
                        </Text>
                        {item.sub && (
                          <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.muted }}>
                            {item.sub}
                          </Text>
                        )}
                      </View>
                      <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
                        {(["push", "email"] as const).map((ch) => (
                          <TouchableOpacity
                            key={ch}
                            onPress={() => toggle(item.id, ch)}
                            style={{ width: 46, alignItems: "center" }}
                          >
                            <View
                              style={{
                                width: 30,
                                height: 17,
                                borderRadius: 9,
                                backgroundColor: p[ch] ? t.accent : t.line,
                              }}
                            >
                              <View
                                style={{
                                  width: 13,
                                  height: 13,
                                  borderRadius: 7,
                                  backgroundColor: "#fff",
                                  position: "absolute",
                                  top: 2,
                                  left: p[ch] ? 15 : 2,
                                }}
                              />
                            </View>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  );
                })}
              </GlassCard>
            </Reveal>
          ))}

          <Text
            style={{
              fontSize: 10,
              fontFamily: font.bodyMedium,
              color: t.faint,
              textAlign: "center",
              paddingVertical: 8,
            }}
          >
            Transactional emails (booking confirmations, payout receipts) cannot be disabled.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
