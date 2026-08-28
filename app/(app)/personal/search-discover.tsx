import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useGetExploreListingsQuery,
  useGetGroupsQuery,
  useJoinGroupMutation,
} from "@/store/apiSlice";
import { useAppSelector } from "@/store/hooks";
import { selectCurrentUser } from "@/store/authSlice";
import { useFieldColors } from "./tokens";
import CachedImage from "@/components/CachedImage";
import { Icon, IconName } from "@/components/ui/Icon";
import { font, radius, useTheme } from "@/theme";

// ─── constants ─────────────────────────────────────────────────────
const FILTER_TABS = ["All", "People", "Groups", "Business"];

const LISTING_ICONS: Record<string, string> = {
  hotel: "hotel", trek_guide: "trek_guide", adventure_activity: "adventure_activity",
  taxi_driver: "taxi_driver", travel_agent: "travel_agent", gear_apparel: "gear_apparel", ride_rental: "ride_rental",
};
const LISTING_TYPE_LABEL: Record<string, string> = {
  hotel: "hotel", trek_guide: "trek_guide", adventure_activity: "adventure_activity",
  taxi_driver: "taxi_driver", travel_agent: "travel_agent", gear_apparel: "gear_apparel", ride_rental: "ride_rental",
};


// Preferences are derived dynamically from backend data.

type Badge = { label: string; bg: string; color: string };


function fmtGroupDates(g: any): string {
  const fmt = (d: string) =>
    new Date(d).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
  if (g.startDate && g.endDate) return `${fmt(g.startDate)}–${fmt(g.endDate)}`;
  if (g.startDate) return fmt(g.startDate);
  return "Dates TBD";
}


// ─── component ─────────────────────────────────────────────────────
/** Row title/subtitle styles, shared by the three result lists. */
function useRowText() {
  const C = useFieldColors();
  return {
    nameStyle: { fontSize: 12, fontWeight: "600" as const, color: C.text, marginBottom: 2 },
    subStyle: { fontSize: 10, color: C.muted },
  };
}

export default function SearchDiscoverScreen() {
  const C = useFieldColors();
  const { t } = useTheme();
  const { nameStyle, subStyle } = useRowText();

  // Colour-bearing constants live in the component so they follow the
  // active theme (they were module-level literals before).
  const LISTING_BG: Record<string, string> = {
    hotel: C.amberMid, trek_guide: C.greenBg, adventure_activity: C.coralBg,
    taxi_driver: C.blueBg, travel_agent: C.lilacBg, gear_apparel: C.tealBg, ride_rental: C.cream2,
  };
  const LISTING_COLOR: Record<string, string> = {
    hotel: C.amberDark, trek_guide: C.green, adventure_activity: C.coral,
    taxi_driver: C.blue, travel_agent: C.lilac, gear_apparel: C.teal, ride_rental: C.muted,
  };
  // People discovery will be powered by the backend API in a future release.

  const params = useLocalSearchParams<{ tab?: string; location?: string }>();

  const initialTab = params.tab ? Math.min(3, Math.max(0, parseInt(params.tab, 10))) : 0;
  const initialQuery = params.location ?? "";

  const [activeTab, setActiveTab] = useState(initialTab);
  const [query, setQuery] = useState(initialQuery);
  const [selectedPrefs, setSelectedPrefs] = useState<Set<string>>(new Set());
  const [followed, setFollowed] = useState<Record<string, boolean>>({});
  const [joined, setJoined] = useState<Record<string, boolean>>({});
  const inputRef = useRef<TextInput>(null);

  // Fetch all live listings from backend (pageSize is capped at 100 server-side)
  const { data: exploreData, isLoading: bizLoading } = useGetExploreListingsQuery({ limit: 100 });
  const [bizType, setBizType] = useState<string>(""); // "" = all categories

  // Fetch discoverable groups (public + ones the user belongs to)
  const { data: groupsData } = useGetGroupsQuery();
  const [joinGroup] = useJoinGroupMutation();
  const me = useAppSelector(selectCurrentUser);

  const GROUPS = useMemo(() => {
    return (groupsData?.data?.items ?? []).map((g: any) => {
      const members = Array.isArray(g.members) ? g.members : [];
      const isOpen = (g.visibility ?? "open") === "open";
      return {
        id: g.id,
        icon: "groups" as IconName,
        avBg: C.lilacBg,
        name: g.name ?? "Travel Group",
        sub: `${fmtGroupDates(g)} · ${g.destination ?? "India"} · ${members.length} of ${g.maxMembers ?? 10} spots`,
        badges: [
          isOpen
            ? { label: "Open", bg: C.greenBg, color: C.green }
            : { label: "Private", bg: C.skyBg, color: C.sky },
        ] as Badge[],
        isMember: members.some((m: any) => m.userId === me?.id),
      };
    });
  }, [groupsData, me]);

  // Transform API listings into display format
  const BUSINESSES = useMemo(() => {
    return (exploreData?.data?.items ?? []).map((l: any) => ({
      id: l.id,
      listingType: l.listingType,
      icon: (LISTING_ICONS[l.listingType] ?? "shop") as IconName,
      cover: Array.isArray(l.images) && l.images.length > 0 ? l.images[0] : null,
      avBg: LISTING_BG[l.listingType] ?? C.cream2,
      name: l.title ?? l.name ?? "Unnamed",
      sub: `${LISTING_TYPE_LABEL[l.listingType] ?? l.listingType} · ${l.city ?? "India"} · ★${l.formData?.rating ?? "4.5"}`,
      badges: [
        { label: LISTING_TYPE_LABEL[l.listingType] ?? l.listingType, bg: LISTING_BG[l.listingType] ?? C.cream2, color: LISTING_COLOR[l.listingType] ?? C.muted },
        { label: "✓ Verified", bg: C.greenBg, color: C.green },
      ] as Badge[],
    }));
  }, [exploreData]);

  const prefChips = useMemo(() => {
    const set = new Set<string>();
    const chips: { label: string; icon?: IconName; keywords: string[] }[] = [];
    const addChip = (label: string, icon?: IconName, keywords?: string[]) => {
      if (set.has(label)) return;
      set.add(label);
      chips.push({ label, icon, keywords: keywords ?? [label.toLowerCase()] });
    };
    
    const gItems = groupsData?.data?.items ?? [];
    const bItems = exploreData?.data?.items ?? [];
    
    const hasTag = (tag: string) => gItems.some((g: any) => g.tags?.includes(tag));
    
    if (hasTag("Adventure") || bItems.some((b: any) => b.listingType === "adventure_activity")) 
      addChip("Adventure", "adventure_activity", ["adventure", "trek", "activity"]);
    if (hasTag("Beach")) addChip("Beach", "sun", ["beach", "goa", "ocean", "coastal"]);
    if (hasTag("Co-ed")) addChip("Co-ed", undefined, ["co-ed"]);
    if (hasTag("Women Only")) addChip("Women Only", undefined, ["women", "women only"]);
    
    for (const b of bItems) if (b.city) addChip(b.city);
    for (const g of gItems) if (g.destination) addChip(g.destination);
    
    if (chips.length === 0) {
      addChip("Adventure", "adventure_activity", ["adventure", "trek", "activity"]);
      addChip("Beach", "sun", ["beach", "goa", "ocean", "coastal"]);
      addChip("Co-ed", undefined, ["co-ed"]);
      addChip("Women Only", undefined, ["women"]);
      addChip("Manali");
    }
    return chips.slice(0, 6);
  }, [groupsData, exploreData]);

  const togglePref = (label: string) => {
    setSelectedPrefs((p) => {
      const next = new Set(p);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  };

  const activeKeywords = prefChips.filter((c) => selectedPrefs.has(c.label)).flatMap((c) => c.keywords);

  const matchesPref = <T extends { name: string; sub: string; badges?: { label: string }[] }>(item: T) => {
    if (activeKeywords.length === 0) return true;
    const text = [item.name, item.sub, ...(item.badges?.map(b => b.label) ?? [])].join(" ").toLowerCase();
    return activeKeywords.some(kw => text.includes(kw));
  };

  const q = query.trim().toLowerCase();
  const filterName = <T extends { name: string; sub: string }>(items: T[]) =>
    q ? items.filter((x) => x.name.toLowerCase().includes(q) || x.sub.toLowerCase().includes(q)) : items;

  const filterAll = <T extends { name: string; sub: string; badges?: { label: string }[] }>(items: T[]) =>
    (filterName(items as any) as T[]).filter(matchesPref);

  const showPeople = activeTab === 0 || activeTab === 1;
  const showGroups = activeTab === 0 || activeTab === 2;
  const showBiz = activeTab === 0 || activeTab === 3;

  // const peopleFilt = filterAll(PEOPLE);
  const groupsFilt = filterAll(GROUPS);
  const bizFilt = filterAll(BUSINESSES).filter((b: any) => !bizType || b.listingType === bizType);

  // Category chips (the 7 listing types) with live counts from the fetched set.
  const bizCounts: Record<string, number> = {};
  for (const b of BUSINESSES as any[]) bizCounts[b.listingType] = (bizCounts[b.listingType] ?? 0) + 1;
  const CATEGORY_CHIPS = [
    { key: "", label: "All", icon: "sparkle" as IconName },
    { key: "hotel", label: "Stays", icon: "hotel" as IconName },
    { key: "trek_guide", label: "Trek Guides", icon: "trek_guide" as IconName },
    { key: "adventure_activity", label: "Activities", icon: "adventure_activity" as IconName },
    { key: "taxi_driver", label: "Cabs", icon: "taxi_driver" as IconName },
    { key: "travel_agent", label: "Agents", icon: "travel_agent" as IconName },
    { key: "gear_apparel", label: "Gear", icon: "gear_apparel" as IconName },
    { key: "ride_rental", label: "Rentals", icon: "ride_rental" as IconName },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.ink }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={C.navy} />

      {/* ── Search header ── */}
      <View style={{ backgroundColor: C.ink, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 14 }}>
        {/* Title row */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Icon name="back" size={17} color="#FFFFFF" weight="bold" />
          </TouchableOpacity>
          <Text style={{ fontSize: 17, fontWeight: "700", color: "#fff", flex: 1 }}>
            Search & Discover
          </Text>
        </View>

        {/* Search bar — real TextInput */}
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => inputRef.current?.focus()}
          style={{
            backgroundColor: "rgba(255,255,255,0.10)",
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.20)",
            borderRadius: 12,
            paddingHorizontal: 14,
            paddingVertical: 10,
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            marginBottom: 12,
          }}
        >
          <Icon name="search" size={15} color={C.muted} />
          <TextInput
            ref={inputRef}
            value={query}
            onChangeText={setQuery}
            placeholder="Search people, groups, businesses…"
            placeholderTextColor="rgba(255,255,255,0.40)"
            style={{ flex: 1, fontSize: 13, color: "#fff", padding: 0 }}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery("")}>
              <Icon name="close" size={14} color="rgba(255,255,255,0.5)" weight="bold" />
            </TouchableOpacity>
          )}
        </TouchableOpacity>

        {/* Category filter tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {FILTER_TABS.map((tab, i) => {
            const on = i === activeTab;
            return (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(i)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 5,
                  borderRadius: radius.pill,
                  borderWidth: 1,
                  borderColor: on ? C.white : "rgba(255,255,255,0.20)",
                  backgroundColor: on ? C.white : "rgba(255,255,255,0.10)",
                }}
              >
                <Text style={{
                  fontSize: 10.5,
                  fontFamily: on ? font.bodyBold : font.bodySemi,
                  color: on ? C.navy : "rgba(255,255,255,0.75)",
                }}>
                  {tab}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* ── Preference filters strip ── */}
      <View style={{ backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: C.border, paddingHorizontal: 16, paddingVertical: 8 }}>
        <Text style={{ fontSize: 10, fontWeight: "600", color: C.muted, letterSpacing: 0.6, textTransform: "uppercase", marginBottom: 6 }}>
          Filter by preference
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {prefChips.map((chip) => {
            const on = selectedPrefs.has(chip.label);
            return (
              <TouchableOpacity
                key={chip.label}
                onPress={() => togglePref(chip.label)}
                style={{
                  paddingHorizontal: 11,
                  paddingVertical: 5,
                  borderRadius: radius.pill,
                  borderWidth: 1,
                  borderColor: on ? C.coral : C.border,
                  backgroundColor: on ? C.coral : C.white,
                }}
              >
                <Text style={{ fontSize: 10.5, fontFamily: on ? font.bodyBold : font.bodySemi, color: on ? t.onAccent : C.muted }}>
                  {chip.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* ── Results ── */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView style={{ flex: 1, backgroundColor: "#fff" }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        {/* People */}
        {showPeople && (
          <>
            <SectionLabel>People</SectionLabel>
            <View style={{ alignItems: "center", paddingVertical: 32, backgroundColor: "#fff", borderRadius: 12, borderWidth: 1, borderColor: C.border, marginBottom: 16 }}>
              <Icon name="search" size={24} color={C.muted} />
              <Text style={{ fontSize: 13, fontWeight: "700", color: C.navy, marginBottom: 4, marginTop: 8 }}>
                People Coming Soon
              </Text>
              <Text style={{ fontSize: 11, color: C.muted, textAlign: "center", paddingHorizontal: 20 }}>
                Soon you'll be able to discover and connect with other travelers.
              </Text>
            </View>
          </>
        )}

        {/* Groups */}
        {showGroups && (
          <>
            <SectionLabel>Groups</SectionLabel>
            {groupsFilt.map((g: any) => {
              const isJoined = g.isMember || joined[g.id];
              return (
                <ResultCard key={g.id}>
                  <View style={[avStyle, { backgroundColor: g.avBg }]}>
                    <Text style={{ fontSize: 20 }}>{g.emoji}</Text>
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={nameStyle}>{g.name}</Text>
                    <Text style={subStyle}>{g.sub}</Text>
                    <BadgeRow badges={g.badges} />
                  </View>
                  <TouchableOpacity
                    onPress={async () => {
                      // Without the id the chat opened on whatever group the
                      // screen defaulted to, not the one that was tapped.
                      const openChat = () =>
                        router.push({
                          pathname: "/(app)/personal/group-chat" as any,
                          params: { groupId: g.id, groupName: g.name },
                        });
                      if (isJoined) {
                        openChat();
                        return;
                      }
                      try {
                        await joinGroup(g.id).unwrap();
                        setJoined((j) => ({ ...j, [g.id]: true }));
                        openChat();
                      } catch {
                        // Already a member or group full — reflect membership if known
                        setJoined((j) => ({ ...j, [g.id]: true }));
                      }
                    }}
                    style={{
                      paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20,
                      backgroundColor: isJoined ? C.greenBg : C.coral,
                    }}
                  >
                    <Text style={{ fontSize: 10, fontWeight: "600", color: isJoined ? C.green : "#fff" }}>
                      {isJoined ? "✓ Joined" : "Join"}
                    </Text>
                  </TouchableOpacity>
                </ResultCard>
              );
            })}
          </>
        )}

        {/* Business Listings */}
        {showBiz && (
          <>
            <SectionLabel>Businesses & Listings</SectionLabel>

            {/* Category filter chips — browse all listing types */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 7, paddingBottom: 10, paddingRight: 8 }}
            >
              {CATEGORY_CHIPS.map((c) => {
                const on = bizType === c.key;
                const count = c.key ? (bizCounts[c.key] ?? 0) : BUSINESSES.length;
                return (
                  <TouchableOpacity
                    key={c.key || "all"}
                    onPress={() => setBizType(c.key)}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 5,
                      paddingHorizontal: 11,
                      paddingVertical: 6,
                      borderRadius: radius.pill,
                      backgroundColor: on ? C.navy : C.white,
                      borderWidth: 1,
                      borderColor: on ? C.navy : C.border,
                    }}
                  >
                    <Icon name={c.icon} size={12} color={on ? C.white : C.muted} weight="fill" />
                    <Text style={{ fontSize: 11, fontFamily: on ? font.bodyBold : font.bodySemi, color: on ? C.white : C.muted }}>
                      {c.label}
                    </Text>
                    <View style={{ backgroundColor: on ? "rgba(255,255,255,0.22)" : C.cream2, borderRadius: 10, paddingHorizontal: 5, paddingVertical: 1 }}>
                      <Text style={{ fontSize: 9, fontFamily: font.bodyBold, color: on ? C.white : C.muted }}>{count}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {bizLoading ? (
              <View style={{ alignItems: "center", paddingVertical: 24 }}>
                <ActivityIndicator color={C.coral} />
                <Text style={{ fontSize: 10, color: C.muted, marginTop: 8 }}>Loading listings…</Text>
              </View>
            ) : bizFilt.length === 0 ? (
              <View style={{ alignItems: "center", paddingVertical: 24 }}>
                <Text style={{ fontSize: 11, color: C.muted }}>No listings match your search.</Text>
              </View>
            ) : (
              bizFilt.map((b: any) => (
                <ResultCard key={b.id} onPress={() => router.push({ pathname: "/(app)/personal/place-detail" as any, params: { listingId: b.id } })}>
                  {b.cover ? (
                    <CachedImage uri={b.cover} style={[avStyle, { backgroundColor: b.avBg }]} />
                  ) : (
                    <View style={[avStyle, { backgroundColor: b.avBg }]}>
                      <Text style={{ fontSize: 20 }}>{b.emoji}</Text>
                    </View>
                  )}
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={nameStyle}>{b.name}</Text>
                    <Text style={subStyle}>{b.sub}</Text>
                    <BadgeRow badges={b.badges} />
                  </View>
                  <TouchableOpacity
                    onPress={() => router.push({ pathname: "/(app)/personal/place-detail" as any, params: { listingId: b.id } })}
                    style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, backgroundColor: C.ink }}
                  >
                    <Text style={{ fontSize: 10, fontWeight: "600", color: "#fff" }}>View →</Text>
                  </TouchableOpacity>
                </ResultCard>
              ))
            )}
          </>
        )}

        {/* Empty state */}
        {!bizLoading && peopleFilt.length === 0 && groupsFilt.length === 0 && bizFilt.length === 0 && (
          <View style={{ alignItems: "center", paddingTop: 48, paddingBottom: 32 }}>
            <Icon name="search" size={30} color={C.muted} />
            <Text style={{ fontSize: 14, fontWeight: "700", color: C.navy, marginBottom: 4 }}>No results found</Text>
            <Text style={{ fontSize: 11, color: C.muted }}>Try different keywords or preferences</Text>
          </View>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── sub-components ────────────────────────────────────────────────
function SectionLabel({ children }: { children: React.ReactNode }) {
  const C = useFieldColors();
  return (
    <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.cream2 }}>
      <Text style={{ fontSize: 10, fontWeight: "700", color: C.muted, textTransform: "uppercase", letterSpacing: 0.7 }}>
        {children}
      </Text>
    </View>
  );
}

function ResultCard({ children, onPress }: { children: React.ReactNode; onPress?: () => void }) {
  const C = useFieldColors();
  const Inner = (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 11, paddingHorizontal: 16, paddingVertical: 11, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: C.cream2 }}>
      {children}
    </View>
  );
  if (onPress) {
    return <TouchableOpacity onPress={onPress} activeOpacity={0.75}>{Inner}</TouchableOpacity>;
  }
  return Inner;
}

function BadgeRow({ badges }: { badges: Badge[] }) {
  return (
    <View style={{ flexDirection: "row", gap: 4, flexWrap: "wrap", marginTop: 4 }}>
      {badges.map((b) => (
        <View key={b.label} style={{ backgroundColor: b.bg, borderRadius: 20, paddingHorizontal: 6, paddingVertical: 2 }}>
          <Text style={{ fontSize: 8, fontWeight: "600", color: b.color }}>{b.label}</Text>
        </View>
      ))}
    </View>
  );
}

// ─── shared styles ─────────────────────────────────────────────────
const avStyle: any = {
  width: 44,
  height: 44,
  borderRadius: 12,
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};
