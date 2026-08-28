import { NoteCard, SectionLabel, Switch } from "@/components/ui/FormKit";
import { GlassCard } from "@/components/ui/GlassCard";
import { Icon, IconName } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { SkeletonGroup } from "@/components/ui/Skeleton";
import { useGetBusinessListingsQuery, useGetProfileQuery, useUpdateProfileMutation } from "@/store/apiSlice";
import { font, motion, radius, space, useTheme } from "@/theme";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const LISTING_ICON: Record<string, IconName> = {
  hotel: "hotel", trek_guide: "trek_guide", adventure_activity: "adventure_activity",
  taxi_driver: "taxi_driver", travel_agent: "travel_agent", gear_apparel: "gear_apparel", ride_rental: "ride_rental",
};
const LISTING_LABEL: Record<string, string> = {
  hotel: "Hotel", trek_guide: "Trek Guide", adventure_activity: "Adventure",
  taxi_driver: "Cab / Taxi", travel_agent: "Travel Agent", gear_apparel: "Gear", ride_rental: "Rental",
};
const DEFAULT_INTENTS: Record<string, string[]> = {
  hotel: ["Availability", "Pricing", "Directions"],
  trek_guide: ["Group size", "What to bring", "Safety"],
  taxi_driver: ["Route", "Pricing", "Availability"],
  travel_agent: ["Packages", "Visas", "Booking"],
  adventure_activity: ["Safety", "What to bring", "Group size"],
  gear_apparel: ["Sizes", "Rental rates", "Availability"],
  ride_rental: ["Models", "Pricing", "License requirements"],
};

const VIOLET = "#7159C8";

export default function AIReplySettingsScreen() {
  const router = useRouter();
  const { t } = useTheme();
  const { data: listingsData, isLoading } = useGetBusinessListingsQuery();
  const { data: profileData } = useGetProfileQuery();
  const [updateProfile] = useUpdateProfileMutation();
  const [toggles, setToggles] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState(false);

  const listings: any[] = (listingsData?.data?.items ?? []).map((l: any) => ({
    id: l.id,
    icon: LISTING_ICON[l.listingType] ?? ("listings" as IconName),
    name: l.title ?? `${LISTING_LABEL[l.listingType] ?? l.listingType}`,
    intents: DEFAULT_INTENTS[l.listingType] ?? ["Availability", "Pricing"],
    live: l.status === "live",
  }));

  // Hydrate saved toggles from profile settings, then fall back to
  // "on for live listings" for any listing not yet in the saved map.
  useEffect(() => {
    if (!listings.length || hydrated) return;
    const saved = profileData?.data?.settings?.aiReplySettings ?? {};
    const m: Record<string, boolean> = {};
    listings.forEach((l) => { m[l.id] = saved[l.id] != null ? !!saved[l.id] : l.live; });
    setToggles(m);
    setHydrated(true);
  }, [listings.length, profileData, hydrated]);

  function toggle(id: string) {
    setToggles((p) => {
      const next = { ...p, [id]: !p[id] };
      // Persist to profile settings
      updateProfile({ settings: { aiReplySettings: next } });
      return next;
    });
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#101A30" }} edges={["top", "bottom"]}>
      <StatusBar style="light" />
      <ScrollView style={{ flex: 1, backgroundColor: t.ground }} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="AI Reply Settings"
          subtitle="Auto-reply per listing · Intent categories"
          onBack={() => router.back()}
        />

        <View style={{ paddingHorizontal: space.lg, paddingBottom: 24, paddingTop: 14 }}>
          {/* Info banner */}
          <Reveal>
            <NoteCard tone="accent" icon="robot">
              AI auto-reply uses live listing data (calendar, prices) to answer guest queries.
              Responses are labelled &quot;Sent by AI&quot; in chat.
            </NoteCard>

            <SectionLabel>Per-Listing AI Toggle</SectionLabel>
          </Reveal>

          {isLoading && <SkeletonGroup rows={3} height={86} />}

          {!isLoading && listings.length === 0 && (
            <GlassCard style={{ alignItems: "center", marginBottom: 8 }}>
              <Text style={{ fontSize: 12, fontFamily: font.bodyMedium, color: t.muted }}>
                No listings found. Create a listing first.
              </Text>
            </GlassCard>
          )}

          {listings.map((l, i) => {
            const isOn = toggles[l.id];
            return (
              <Reveal key={l.id} delay={motion.stagger * (0.5 + i * 0.4)}>
                <GlassCard padded={false} style={{ overflow: "hidden", marginBottom: 8 }}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                      padding: 10,
                      borderBottomWidth: 1,
                      borderBottomColor: t.lineSoft,
                    }}
                  >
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
                      <Icon name={l.icon} size={16} color={t.accent} />
                    </View>
                    <Text
                      style={{ fontSize: 12, fontFamily: font.bodySemi, color: t.text, flex: 1 }}
                      numberOfLines={1}
                    >
                      {l.name}
                    </Text>
                    <Switch value={!!isOn} onChange={() => toggle(l.id)} />
                  </View>
                  <View style={{ padding: 9, backgroundColor: t.glass }}>
                    {isOn && l.intents.length > 0 ? (
                      <View>
                        <Text
                          style={{
                            fontSize: 10,
                            fontFamily: font.bodyMedium,
                            color: t.muted,
                            marginBottom: 5,
                          }}
                        >
                          Responds to:
                        </Text>
                        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 5 }}>
                          {l.intents.map((intent: string) => (
                            <View
                              key={intent}
                              style={{
                                backgroundColor: "rgba(113,89,200,0.14)",
                                borderRadius: radius.pill,
                                paddingHorizontal: 9,
                                paddingVertical: 3,
                              }}
                            >
                              <Text style={{ fontSize: 9, fontFamily: font.bodyBold, color: VIOLET }}>
                                {intent}
                              </Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    ) : (
                      <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.faint }}>
                        AI auto-reply is OFF for this listing.
                      </Text>
                    )}
                  </View>
                </GlassCard>
              </Reveal>
            );
          })}

          <Reveal delay={motion.stagger * 2}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginTop: 8,
              }}
            >
              <SectionLabel style={{ flex: 1 }}>Quick Reply Templates</SectionLabel>
              <TouchableOpacity
                onPress={() => router.push("/(app)/biz/templates" as any)}
                style={{ paddingLeft: 10, paddingBottom: 6 }}
              >
                <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: t.accent }}>
                  Manage templates →
                </Text>
              </TouchableOpacity>
            </View>

            <GlassCard padded={false} style={{ padding: 11, marginBottom: 10 }}>
              <Text style={{ fontSize: 12, fontFamily: font.bodySemi, color: t.text }}>
                5 templates saved
              </Text>
              <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>
                Pricing enquiry · Availability · Directions · Safety info · Group size
              </Text>
            </GlassCard>

            <NoteCard tone="ok" icon="sparkle">
              Add more intent-specific templates to improve AI response coverage.{" "}
              <Text style={{ fontFamily: font.bodyBold, color: t.ok }}>Add template →</Text>
            </NoteCard>
          </Reveal>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
