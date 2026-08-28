import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useMemo, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Share, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDeleteItineraryMutation, useGetItinerariesQuery } from "@/store/apiSlice";
import { useFieldColors } from "./tokens";
import { FieldHeader, HeaderAction } from "@/components/ui/FieldHeader";
import { Icon } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { font, radius, space, useTheme } from "@/theme";

const FILTER_TABS = ["All", "Upcoming", "Completed", "Draft"];
const TAB_STATUS = ["", "upcoming", "completed", "draft"];


export default function SavedItinerariesScreen() {
  const C = useFieldColors();
  const { t } = useTheme();

  // Colour-bearing constants live in the component so they follow the
  // active theme (they were module-level literals before).
  const STATUS_META: Record<string, { label: string; bg: string; color: string }> = {
    upcoming:  { label: "Upcoming",  bg: C.amberMid, color: C.amberDark },
    completed: { label: "Completed", bg: C.greenBg,  color: C.green },
    draft:     { label: "Draft",     bg: C.blueBg,   color: C.blue },
  };

  const [activeTab, setActiveTab] = useState(0);
  const { data, isLoading, refetch } = useGetItinerariesQuery();
  const [deleteItinerary] = useDeleteItineraryMutation();

  const all: any[] = useMemo(() => (Array.isArray(data?.data) ? data.data : []), [data]);
  const filtered = useMemo(() => {
    const s = TAB_STATUS[activeTab];
    return s ? all.filter((it) => it.status === s) : all;
  }, [all, activeTab]);

  const openDetail = (it: any) =>
    router.push({ pathname: "/(app)/personal/itinerary" as any, params: { id: it.id } });
  const openMap = (it: any) =>
    router.push({ pathname: "/(app)/personal/map-view" as any, params: { id: it.id } });

  const shareItinerary = async (it: any) => {
    try {
      await Share.share({
        title: it.title,
        message: `Check out my ${it.title} itinerary on GST!\n\n${it.destination}${it.dates ? ` · ${it.dates}` : ""}${it.places ? ` · ${it.places} places` : ""}${it.budget ? ` · ${it.budget} est.` : ""}`,
      });
    } catch {
      Alert.alert("Unable to share right now.");
    }
  };

  const confirmDelete = (it: any) => {
    Alert.alert("Delete itinerary", `Delete "${it.title}"? This can't be undone.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteItinerary(it.id).unwrap();
            refetch();
          } catch (e: any) {
            Alert.alert("Delete failed", e?.data?.error ?? "Please try again.");
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />

      <FieldHeader
        title="Saved itineraries"
        sub={`${filtered.length} of ${all.length} plan${all.length === 1 ? "" : "s"} shown`}
        // The empty state carries its own "Plan a trip" call, so the header
        // action would be the same button twice on the same screen.
        right={
          all.length === 0 ? undefined : (
            <HeaderAction
              icon="sparkle"
              label="New"
              tone="solid"
              onPress={() => router.push("/(app)/personal/ai-planner")}
            />
          )
        }
      />

      <View>

        {/* Filter tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0 }}
          contentContainerStyle={{ paddingHorizontal: space.lg, paddingVertical: 10, gap: 7 }}
        >
          {FILTER_TABS.map((tab, i) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(i)}
              style={{
                paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill,
                borderWidth: 1,
                borderColor: i === activeTab ? C.coral : C.border,
                backgroundColor: i === activeTab ? C.coralBg : C.white,
              }}
            >
              <Text style={{ fontSize: 11, fontFamily: i === activeTab ? font.bodyBold : font.bodySemi, color: i === activeTab ? C.coralDark : C.muted }}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {isLoading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: C.cream }}>
          <ActivityIndicator color={C.coral} />
        </View>
      ) : (
        <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 14 }}>
          {filtered.length === 0 ? (
            <Reveal>
              <View style={{ alignItems: "center", paddingTop: 50, paddingHorizontal: 26 }}>
                <View
                  style={{
                    width: 58, height: 58, borderRadius: 29, backgroundColor: C.coralBg,
                    alignItems: "center", justifyContent: "center", marginBottom: 13,
                  }}
                >
                  <Icon name="map" size={26} color={C.coral} />
                </View>
                <Text style={{ fontSize: 15, fontFamily: font.bodyBold, color: C.navy, marginBottom: 5 }}>
                  {all.length === 0
                    ? "No itineraries yet"
                    : `No ${FILTER_TABS[activeTab].toLowerCase()} itineraries`}
                </Text>
                <Text
                  style={{
                    fontSize: 12, lineHeight: 18, fontFamily: font.bodyMedium,
                    color: C.muted, marginBottom: 20, textAlign: "center",
                  }}
                >
                  {all.length === 0
                    ? "Plan a route and it will be saved here."
                    : `You have ${all.length} plan${all.length === 1 ? "" : "s"} under other filters.`}
                </Text>
                {/* With plans already saved, the useful action is clearing the
                    filter — not a second copy of the header's "New" button. */}
                {all.length === 0 ? (
                  <PressableScale
                    onPress={() => router.push("/(app)/personal/ai-planner")}
                    style={{
                      flexDirection: "row", alignItems: "center", gap: 7,
                      backgroundColor: C.coral, borderRadius: radius.pill,
                      paddingHorizontal: 20, paddingVertical: 11,
                    }}
                  >
                    <Icon name="sparkle" size={14} color={t.onAccent} weight="fill" />
                    <Text style={{ fontSize: 12.5, fontFamily: font.bodyBold, color: t.onAccent }}>
                      Plan a trip
                    </Text>
                  </PressableScale>
                ) : (
                  <PressableScale
                    onPress={() => setActiveTab(0)}
                    style={{
                      flexDirection: "row", alignItems: "center", gap: 7,
                      backgroundColor: C.coralBg, borderRadius: radius.pill,
                      paddingHorizontal: 20, paddingVertical: 11,
                    }}
                  >
                    <Icon name="listings" size={14} color={C.coralDark} weight="fill" />
                    <Text style={{ fontSize: 12.5, fontFamily: font.bodyBold, color: C.coralDark }}>
                      Show all plans
                    </Text>
                  </PressableScale>
                )}
              </View>
            </Reveal>
          ) : (
            filtered.map((it) => {
              const sm = STATUS_META[it.status] ?? STATUS_META.draft;
              return (
                <View
                  key={it.id}
                  style={{
                    backgroundColor: C.white, borderWidth: 1, borderColor: C.border,
                    borderRadius: radius.xl, padding: 12, marginBottom: 10,
                  }}
                >
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => openDetail(it)}
                    style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}
                  >
                    <View
                      style={{
                        width: 38, height: 38, borderRadius: radius.sm,
                        backgroundColor: C.coralBg, alignItems: "center", justifyContent: "center",
                      }}
                    >
                      <Icon name="map" size={19} color={C.coral} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 13, fontFamily: font.bodyBold, color: C.text }} numberOfLines={1}>
                        {it.title}
                      </Text>
                      {it.destination ? (
                        <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: C.muted, marginTop: 1 }} numberOfLines={1}>
                          {it.destination}
                        </Text>
                      ) : null}
                    </View>
                    <View style={{ backgroundColor: sm.bg, borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 3.5 }}>
                      <Text style={{ fontSize: 9.5, fontFamily: font.bodyBold, color: sm.color }}>{sm.label}</Text>
                    </View>
                  </TouchableOpacity>

                  <View
                    style={{
                      flexDirection: "row", flexWrap: "wrap", gap: 12,
                      marginTop: 10, paddingTop: 9,
                      borderTopWidth: 1, borderTopColor: C.cream2,
                    }}
                  >
                    {it.dates ? <Meta icon="calendar" label={it.dates} /> : null}
                    <Meta icon="mappin" label={`${it.places || 0} places`} />
                    {it.budget ? <Meta icon="money" label={it.budget} /> : null}
                  </View>

                  <View style={{ flexDirection: "row", gap: 6, marginTop: 11 }}>
                    <CardBtn
                      icon={it.status === "draft" ? "edit" : "eye"}
                      label={it.status === "draft" ? "Edit" : "View"}
                      onPress={() => openDetail(it)}
                    />
                    <CardBtn icon="send" label="Share" tone="accent" onPress={() => shareItinerary(it)} />
                    <CardBtn icon="map" label="Map" tone="sky" onPress={() => openMap(it)} />
                    <CardBtn icon="trash" tone="bad" onPress={() => confirmDelete(it)} />
                  </View>
                </View>
              );
            })
          )}

        </ScrollView>
      )}
    </SafeAreaView>
  );
}

/** Icon + label pair used on the itinerary card's meta row. */
function Meta({ icon, label }: { icon: any; label: string }) {
  const C = useFieldColors();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <Icon name={icon} size={11} color={C.muted} weight="fill" />
      <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: C.muted }}>{label}</Text>
    </View>
  );
}

/** Compact action on the itinerary card; label optional for destructive ones. */
function CardBtn({
  icon, label, onPress, tone = "quiet",
}: {
  icon: any;
  label?: string;
  onPress: () => void;
  tone?: "quiet" | "accent" | "sky" | "bad";
}) {
  const C = useFieldColors();
  const map = {
    quiet: { bg: C.cream2, fg: C.text },
    accent: { bg: C.coralBg, fg: C.coralDark },
    sky: { bg: C.skyBg, fg: C.sky },
    bad: { bg: C.redBg, fg: C.red },
  } as const;
  const { bg, fg } = map[tone];
  return (
    <TouchableOpacity
      activeOpacity={0.78}
      onPress={onPress}
      style={{
        flex: label ? 1 : 0, width: label ? undefined : 36,
        flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5,
        backgroundColor: bg, borderRadius: radius.sm, paddingVertical: 8,
      }}
    >
      <Icon name={icon} size={12} color={fg} weight="fill" />
      {label ? <Text style={{ fontSize: 10.5, fontFamily: font.bodyBold, color: fg }}>{label}</Text> : null}
    </TouchableOpacity>
  );
}
