import { GlassCard } from "@/components/ui/GlassCard";
import { GradientHeader } from "@/components/ui/GradientHeader";
import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { font, headerGradient, motion, radius, space, useTheme } from "@/theme";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";

const CATEGORIES: {
  id: string;
  icon: IconName;
  name: string;
  desc: string;
  listed: boolean;
  route: string;
  selected?: boolean;
}[] = [
  {
    id: "hotel",
    icon: "hotel",
    name: "Hotels & Homestays",
    desc: "Hotels, homestays & camps",
    listed: false,
    route: "/(app)/biz/add-hotel",
  },
  {
    id: "travel",
    icon: "travel_agent",
    name: "Travel Agents",
    desc: "Packages & custom trips",
    listed: false,
    route: "/(app)/biz/add-travel-agent",
  },
  {
    id: "trek",
    icon: "trek_guide",
    name: "Trek Guides",
    desc: "Guided treks & expeditions",
    listed: false,
    route: "/(app)/biz/add-trek-guide",
  },
  {
    id: "adventure",
    icon: "adventure_activity",
    name: "Adventure Activities",
    desc: "Rafting, paragliding, bungee",
    listed: false,
    route: "/(app)/biz/add-adventure-activity",
  },
  {
    id: "cab",
    icon: "taxi_driver",
    name: "Cab / Taxi Services",
    desc: "Per-day & multi-day rates",
    listed: false,
    route: "/(app)/biz/add-taxi-driver",
    selected: true,
  },
  {
    id: "ride",
    icon: "ride_rental",
    name: "Ride Rentals",
    desc: "Self-drive cars & bikes",
    listed: false,
    route: "/(app)/biz/add-ride-rental",
  },
  {
    id: "gear",
    icon: "gear_apparel",
    name: "Gear & Apparel",
    desc: "Outdoor clothing & equipment",
    listed: false,
    route: "/(app)/biz/add-gear-apparel",
  },
];

export default function AddListingScreen({ onBack }: { onBack?: () => void }) {
  const router = useRouter();
  const { t } = useTheme();
  const [selected, setSelected] = useState("cab");

  const sel = CATEGORIES.find((c) => c.id === selected);

  function handleContinue(id: string) {
    const cat = CATEGORIES.find((c) => c.id === id);
    if (cat?.route) {
      router.push(cat.route as any);
    }
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.ground }} showsVerticalScrollIndicator={false}>
      {/* ── Header ── */}
      <GradientHeader safeTop={false}>
        {onBack ? (
          <TouchableOpacity
            onPress={onBack}
            style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 6 }}
          >
            <View
              style={{
                width: 30, height: 30, borderRadius: 15,
                backgroundColor: "rgba(151,178,255,0.14)",
                alignItems: "center", justifyContent: "center",
              }}
            >
              <Icon name="back" size={15} color={headerGradient.text} />
            </View>
            <Text style={{ fontSize: 16, fontFamily: font.display, color: headerGradient.text }}>
              Add Listing
            </Text>
          </TouchableOpacity>
        ) : (
          <Text
            style={{
              fontSize: 18, fontFamily: font.display, color: headerGradient.text, marginBottom: 2,
            }}
          >
            Add Listing
          </Text>
        )}
        <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: headerGradient.subText }}>
          Choose a category
        </Text>
      </GradientHeader>

      <View style={{ height: 8 }} />

      {/* ── Category grid ── */}
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          // space-between rather than a column gap: the pair in each row lands
          // flush with both edges at any width, so the grid lines up with the
          // cards above and below it instead of leaving slack on the right.
          justifyContent: "space-between",
          rowGap: 10,
          paddingHorizontal: space.lg,
          paddingBottom: 10,
        }}
      >
        {CATEGORIES.map((cat, i) => (
          <Reveal key={cat.id} delay={motion.stagger * (i * 0.4)} style={{ width: "48%" }}>
            <PressableScale onPress={() => handleContinue(cat.id)}>
              <GlassCard
                padded={false}
                style={{
                  // Reserved height, not content height: names and descriptions
                  // run 1–2 lines depending on copy and screen width, which
                  // left this grid ragged. 130 covers the 2+2-line worst case.
                  minHeight: 130,
                  padding: 12,
                  gap: 6,
                  borderColor: cat.listed ? t.ok : undefined,
                }}
              >
                <View
                  style={{
                    width: 36, height: 36, borderRadius: radius.md,
                    backgroundColor: cat.listed ? t.okDim : t.accentDim,
                    alignItems: "center", justifyContent: "center",
                  }}
                >
                  <Icon name={cat.icon} size={19} color={cat.listed ? t.ok : t.accent} />
                </View>
                <Text
                  numberOfLines={2}
                  style={{
                    fontSize: 11, fontFamily: font.bodySemi, color: t.text, lineHeight: 16,
                  }}
                >
                  {cat.name}
                </Text>
                <Text
                  numberOfLines={2}
                  style={{
                    fontSize: 9, fontFamily: font.bodyMedium, color: t.muted, lineHeight: 13,
                  }}
                >
                  {cat.desc}
                </Text>
                {cat.listed && (
                  <View
                    style={{
                      backgroundColor: t.okDim,
                      borderWidth: 1,
                      borderColor: "rgba(61,220,151,0.4)",
                      borderRadius: radius.pill,
                      paddingHorizontal: 7,
                      paddingVertical: 2,
                      alignSelf: "flex-start",
                    }}
                  >
                    <Text style={{ fontSize: 8, fontFamily: font.bodyBold, color: t.ok }}>
                      ✓ Listed
                    </Text>
                  </View>
                )}
              </GlassCard>
            </PressableScale>
          </Reveal>
        ))}
      </View>

      {/* ── Plan slot alert ── */}
      <Reveal delay={motion.stagger * 3}>
        <GlassCard
          padded={false}
          style={{
            marginHorizontal: space.lg,
            marginBottom: 10,
            borderLeftWidth: 3,
            borderLeftColor: t.warm,
            padding: 12,
            flexDirection: "row",
            gap: 8,
          }}
        >
          <Icon name="reviews" size={14} color={t.warm} weight="fill" />
          <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted, lineHeight: 15, flex: 1 }}>
            <Text style={{ fontFamily: font.bodyBold, color: t.text }}>Standard Plan: </Text>3 of 5
            listing slots used.{" "}
            <Text style={{ color: t.warm, fontFamily: font.bodyBold }}>
              Upgrade to Premium for unlimited →
            </Text>
          </Text>
        </GlassCard>
      </Reveal>
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}
