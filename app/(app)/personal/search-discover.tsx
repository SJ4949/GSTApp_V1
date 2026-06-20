import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

// ─── data ──────────────────────────────────────────────────────────
const FILTER_TABS = ["All", "👤 People", "👥 Groups", "🏢 Business"];

const PREF_CHIPS = [
  { label: "🏔️ Adventure", on: true },
  { label: "🏖️ Beach", on: false },
  { label: "Co-ed", on: true },
  { label: "Women Only", on: false },
  { label: "25–35", on: false },
  { label: "Manali", on: true },
];

type Badge = { label: string; bg: string; color: string };

const PEOPLE = [
  {
    id: "p1",
    initials: "RS",
    avBg: P.lilacBg,
    avColor: P.lilac,
    name: "rohan_adventures",
    sub: "Delhi · Adventure, Trekking · 1.4k followers",
    badges: [
      { label: "🏔️ Trekker", bg: P.lilacBg, color: P.lilac },
      { label: "Mutual: 3", bg: P.cream2, color: P.muted },
    ] as Badge[],
    followed: false,
  },
  {
    id: "p2",
    initials: "NK",
    avBg: P.coralBg,
    avColor: P.coral,
    name: "neha_k_travels",
    sub: "Mumbai · Culture, Food · 820 followers",
    badges: [
      { label: "🍜 Foodie", bg: P.coralBg, color: P.coral },
    ] as Badge[],
    followed: false,
  },
  {
    id: "p3",
    initials: "KP",
    avBg: P.greenBg,
    avColor: P.green,
    name: "karan.peaks",
    sub: "Bangalore · Nature, Photography · 512 followers",
    badges: [
      { label: "🌿 Nature", bg: P.greenBg, color: P.green },
    ] as Badge[],
    followed: false,
  },
];

const GROUPS = [
  {
    id: "g1",
    emoji: "🏔️",
    avBg: P.lilacBg,
    name: "Spiti Adventure Crew",
    sub: "Jun 14–22 · Manali → Spiti · 6 of 8 spots",
    badges: [
      { label: "Co-ed · 25–35", bg: P.lilacBg, color: P.lilac },
      { label: "Open", bg: P.greenBg, color: P.green },
    ] as Badge[],
    joined: false,
  },
  {
    id: "g2",
    emoji: "🌊",
    avBg: P.blueBg,
    name: "Goa Beach Crew",
    sub: "Jul 2025 · Goa · 5 of 12 spots",
    badges: [
      { label: "Co-ed", bg: P.lilacBg, color: P.lilac },
      { label: "Open", bg: P.greenBg, color: P.green },
    ] as Badge[],
    joined: false,
  },
];

const BUSINESSES = [
  {
    id: "b1",
    emoji: "🏡",
    avBg: P.amberMid,
    name: "Snow Peak Lodge",
    sub: "Hotel · Manali · ★4.8 · ₹3,500+/night",
    badges: [
      { label: "🏡 Hotel", bg: P.amberMid, color: P.amberDark },
      { label: "✓ Verified", bg: P.greenBg, color: P.green },
    ] as Badge[],
  },
  {
    id: "b2",
    emoji: "🏕️",
    avBg: P.greenBg,
    name: "Himalayan Ventures",
    sub: "Trek Guide · Manali · ★4.9 · ₹2,000+/day",
    badges: [
      { label: "🏕️ Trek", bg: P.greenBg, color: P.green },
      { label: "✓ Verified", bg: P.greenBg, color: P.green },
    ] as Badge[],
  },
  {
    id: "b3",
    emoji: "🚕",
    avBg: P.blueBg,
    name: "Hill Cabs Co.",
    sub: "Cab · Manali · ★4.7 · ₹2,400 Delhi→Manali",
    badges: [
      { label: "🚕 Cab", bg: P.blueBg, color: P.blue },
      { label: "✓ Verified", bg: P.greenBg, color: P.green },
    ] as Badge[],
  },
];

// ─── component ─────────────────────────────────────────────────────
export default function SearchDiscoverScreen() {
  const params = useLocalSearchParams<{ tab?: string; location?: string }>();

  const initialTab = params.tab ? Math.min(3, Math.max(0, parseInt(params.tab, 10))) : 0;
  const initialQuery = params.location ?? "";

  const [activeTab, setActiveTab] = useState(initialTab);
  const [query, setQuery] = useState(initialQuery);
  const [prefs, setPrefs] = useState(PREF_CHIPS.map((c) => c.on));
  const [followed, setFollowed] = useState<Record<string, boolean>>({});
  const [joined, setJoined] = useState<Record<string, boolean>>({});
  const inputRef = useRef<TextInput>(null);

  const togglePref = (i: number) =>
    setPrefs((p) => p.map((v, idx) => (idx === i ? !v : v)));

  // Map each preference chip index to keywords to match against
  const PREF_KEYWORDS = [
    ["adventure", "trek"],   // 🏔️ Adventure
    ["beach", "goa", "ocean"], // 🏖️ Beach
    ["co-ed"],               // Co-ed
    ["women"],               // Women Only
    ["25", "35", "25–35"],   // 25–35
    ["manali"],              // Manali
  ];

  // Active prefs keywords (only those toggled on)
  const activeKeywords = PREF_KEYWORDS.filter((_, i) => prefs[i]).flat();

  // Preference filter: if any prefs are active, only show items matching at least one keyword
  const matchesPref = <T extends { name: string; sub: string; badges?: { label: string }[] }>(item: T) => {
    if (activeKeywords.length === 0) return true;
    const text = [
      item.name,
      item.sub,
      ...(item.badges?.map(b => b.label) ?? []),
    ].join(" ").toLowerCase();
    return activeKeywords.some(kw => text.includes(kw));
  };

  // Simple filter: hide items whose name/sub doesn't include query
  const q = query.trim().toLowerCase();
  const filterName = <T extends { name: string; sub: string }>(items: T[]) =>
    q ? items.filter((x) => x.name.toLowerCase().includes(q) || x.sub.toLowerCase().includes(q)) : items;

  const filterAll = <T extends { name: string; sub: string; badges?: { label: string }[] }>(items: T[]) =>
    filterName(items as any).filter(matchesPref) as T[];

  const showPeople = activeTab === 0 || activeTab === 1;
  const showGroups = activeTab === 0 || activeTab === 2;
  const showBiz = activeTab === 0 || activeTab === 3;

  const peopleFilt = filterAll(PEOPLE);
  const groupsFilt = filterAll(GROUPS);
  const bizFilt = filterAll(BUSINESSES);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: P.navy }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={P.navy} />

      {/* ── Search header ── */}
      <View style={{ backgroundColor: P.navy, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 14 }}>
        {/* Title row */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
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
          <Text style={{ fontSize: 16 }}>🔍</Text>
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
              <Text style={{ fontSize: 14, color: "rgba(255,255,255,0.5)" }}>✕</Text>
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
                  borderRadius: 20,
                  borderWidth: 1,
                  borderColor: on ? "#fff" : "rgba(255,255,255,0.20)",
                  backgroundColor: on ? "#fff" : "rgba(255,255,255,0.10)",
                }}
              >
                <Text style={{
                  fontSize: 10,
                  fontWeight: on ? "700" : "400",
                  color: on ? P.navy : "rgba(255,255,255,0.75)",
                }}>
                  {tab}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* ── Preference filters strip ── */}
      <View style={{ backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: P.border, paddingHorizontal: 16, paddingVertical: 8 }}>
        <Text style={{ fontSize: 10, fontWeight: "600", color: P.muted, letterSpacing: 0.6, textTransform: "uppercase", marginBottom: 6 }}>
          Filter by preference
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {PREF_CHIPS.map((chip, i) => {
            const on = prefs[i];
            return (
              <TouchableOpacity
                key={chip.label}
                onPress={() => togglePref(i)}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: 20,
                  borderWidth: 1.5,
                  borderColor: on ? P.coral : P.border,
                  backgroundColor: on ? P.coral : "#fff",
                }}
              >
                <Text style={{ fontSize: 10, color: on ? "#fff" : P.muted, fontWeight: on ? "600" : "400" }}>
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
            {peopleFilt.map((p) => (
              <ResultCard key={p.id}>
                <View style={[avStyle, { backgroundColor: p.avBg }]}>
                  <Text style={{ fontSize: 13, fontWeight: "700", color: p.avColor }}>{p.initials}</Text>
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={nameStyle}>{p.name}</Text>
                  <Text style={subStyle}>{p.sub}</Text>
                  <BadgeRow badges={p.badges} />
                </View>
                <TouchableOpacity
                  onPress={() => setFollowed((f) => ({ ...f, [p.id]: !f[p.id] }))}
                  style={{
                    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20,
                    backgroundColor: followed[p.id] ? P.greenBg : P.coral,
                  }}
                >
                  <Text style={{ fontSize: 10, fontWeight: "600", color: followed[p.id] ? P.green : "#fff" }}>
                    {followed[p.id] ? "✓ Following" : "Follow"}
                  </Text>
                </TouchableOpacity>
              </ResultCard>
            ))}
          </>
        )}

        {/* Groups */}
        {showGroups && (
          <>
            <SectionLabel>Groups</SectionLabel>
            {groupsFilt.map((g) => (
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
                  onPress={() => {
                    setJoined((j) => ({ ...j, [g.id]: !j[g.id] }));
                    if (!joined[g.id]) router.push("/(app)/personal/group-chat");
                  }}
                  style={{
                    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20,
                    backgroundColor: joined[g.id] ? P.greenBg : P.coral,
                  }}
                >
                  <Text style={{ fontSize: 10, fontWeight: "600", color: joined[g.id] ? P.green : "#fff" }}>
                    {joined[g.id] ? "✓ Joined" : "Join"}
                  </Text>
                </TouchableOpacity>
              </ResultCard>
            ))}
          </>
        )}

        {/* Business Accounts */}
        {showBiz && (
          <>
            <SectionLabel>Business Accounts</SectionLabel>
            {bizFilt.map((b) => (
              <ResultCard key={b.id} onPress={() => router.push("/(app)/personal/business-profile")}>
                <View style={[avStyle, { backgroundColor: b.avBg }]}>
                  <Text style={{ fontSize: 20 }}>{b.emoji}</Text>
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={nameStyle}>{b.name}</Text>
                  <Text style={subStyle}>{b.sub}</Text>
                  <BadgeRow badges={b.badges} />
                </View>
                <TouchableOpacity
                  onPress={() => router.push("/(app)/personal/business-profile")}
                  style={{
                    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20,
                    backgroundColor: P.navy,
                  }}
                >
                  <Text style={{ fontSize: 10, fontWeight: "600", color: "#fff" }}>View</Text>
                </TouchableOpacity>
              </ResultCard>
            ))}
          </>
        )}

        {/* Empty state */}
        {peopleFilt.length === 0 && groupsFilt.length === 0 && bizFilt.length === 0 && (
          <View style={{ alignItems: "center", paddingTop: 48, paddingBottom: 32 }}>
            <Text style={{ fontSize: 32, marginBottom: 10 }}>🔍</Text>
            <Text style={{ fontSize: 14, fontWeight: "700", color: P.navy, marginBottom: 4 }}>No results found</Text>
            <Text style={{ fontSize: 11, color: P.muted }}>Try different keywords or preferences</Text>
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
  return (
    <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: P.cream2 }}>
      <Text style={{ fontSize: 10, fontWeight: "700", color: P.muted, textTransform: "uppercase", letterSpacing: 0.7 }}>
        {children}
      </Text>
    </View>
  );
}

function ResultCard({ children, onPress }: { children: React.ReactNode; onPress?: () => void }) {
  const Inner = (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 11, paddingHorizontal: 16, paddingVertical: 11, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: P.cream2 }}>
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
const nameStyle: any = { fontSize: 12, fontWeight: "600", color: P.text, marginBottom: 2 };
const subStyle: any = { fontSize: 10, color: P.muted };
