import { router, useLocalSearchParams } from "expo-router";
import { FieldError, addDays, isPast, startOfDay, today, tomorrow, useFormValidation } from "./components/formValidation";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCreateItineraryMutation } from "@/store/apiSlice";
import { useFieldColors } from "./tokens";
import { FieldHeader } from "@/components/ui/FieldHeader";
import { Icon, IconName } from "@/components/ui/Icon";
import { font, radius, useTheme } from "@/theme";

// Labels are the values held in state and sent to the API. The icon for each
// is a lookup rather than a prefix, so the stored data stays plain text.
const VIBES = [
  "Adventure", "Trekking", "Temples", "Cafés",
  "Photography", "Snow sports", "Rafting", "Paragliding",
  "Local food", "Nightlife", "Nature walks", "Camping",
  "Festivals", "Wellness", "Water sports",
];

const VIBE_ICON: Record<string, IconName> = {
  Adventure: "adventure_activity", Trekking: "trek_guide", Temples: "globe", "Cafés": "coffee",
  Photography: "camera", "Snow sports": "snow", Rafting: "water", Paragliding: "adventure_activity",
  "Local food": "restaurant", Nightlife: "wine", "Nature walks": "tree", Camping: "tent",
  Festivals: "events", Wellness: "flower", "Water sports": "boat",
};

// The tiers carried fixed per-day rupee ranges ("<₹5k/day", "₹5–15k/day",
// "₹15k+/day"). Those numbers can't hold across destinations and seasons, so
// the tier is now chosen by name only.
const BUDGETS: { label: string; icon: IconName }[] = [
  { label: "Budget", icon: "wallet" },
  { label: "Mid-range", icon: "money" },
  { label: "Luxury", icon: "crown" },
];

const ACCOMM = ["Homestay", "Hotel", "Camping", "Hostel"];
const ACCOMM_ICON: Record<string, IconName> = {
  Homestay: "homestay", Hotel: "hotel", Camping: "tent", Hostel: "dorm",
};

const TRAVELLER_OPTIONS = [
  "Solo (1 person)",
  "Couple (2 people)",
  "Family (3–4 people)",
  "Group (5+ people)",
];
const TRAVELLER_ICON: Record<string, IconName> = {
  "Solo (1 person)": "person",
  "Couple (2 people)": "couple",
  "Family (3–4 people)": "kids",
  "Group (5+ people)": "users",
};

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function pad(n: number) { return String(n).padStart(2, "0"); }
function formatDate(d: Date) {
  return `${MONTHS[d.getMonth()]} ${pad(d.getDate())}, ${d.getFullYear()}`;
}
function shortDate(d: Date) { return `${MONTHS[d.getMonth()]} ${d.getDate()}`; }


const PER_DAY_BY_BUDGET = [4000, 9000, 18000]; // Budget | Mid | Luxury



// Builds a day-by-day plan skeleton tailored to the chosen destination & vibes.


function budgetBreakdown(total: number): [string, string][] {
  const fmt = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
  return [
    ["Accommodation", fmt(total * 0.4)],
    ["Transport", fmt(total * 0.2)],
    ["Activities", fmt(total * 0.2)],
    ["Food", fmt(total * 0.15)],
    ["Misc", fmt(total * 0.05)],
  ];
}

// A trip planned now starts today at the earliest; the previous defaults sat
// three weeks out for no reason the user could see.
const DEFAULT_START = today();
const DEFAULT_END = tomorrow();
const YEAR_OPTIONS = [0, 1, 2].map((n) => new Date().getFullYear() + n);

export default function AIPlannerScreen() {
  const C = useFieldColors();
  const { t } = useTheme();
  const { destination: destParam } = useLocalSearchParams<{ destination?: string }>();
  const form = useFormValidation();
  function buildDays(destination: string, start: Date, nDays: number, vibes: string[], accomm: string) {
    const accLabel = accomm || "stay";
    const days: any[] = [];
    for (let i = 0; i < nDays; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const date = shortDate(d);
      let sub: string;
      let places: any[];
      if (i === 0) {
        sub = "Arrival";
        places = [
          { id: `d${i}p0`, emoji: "travel_agent", name: `Arrive ${destination} · Check-in`, time: `2:00 PM · ${accLabel}`, dur: "1h", bg: bg(0), travel: "On arrival" },
          { id: `d${i}p1`, emoji: "restaurant", name: "Local dinner", time: "7:30 PM · Explore nearby", dur: "1.5h", bg: bg(3), travel: null },
        ];
      } else if (i === nDays - 1) {
        sub = "Departure";
        places = [
          { id: `d${i}p0`, emoji: "cart", name: "Souvenir shopping", time: "10:00 AM", dur: "1.5h", bg: bg(2), travel: null },
          { id: `d${i}p1`, emoji: "travel_agent", name: `Depart ${destination}`, time: "3:00 PM · Checkout", dur: "1h", bg: bg(1), travel: null },
        ];
      } else {
        const vLabel = vibes[(i - 1) % Math.max(1, vibes.length)] || "Sightseeing";
        const vEmoji: string = VIBE_ICON[vLabel] ?? "mappin";
        sub = vLabel;
        places = [
          { id: `d${i}p0`, emoji: vEmoji, name: `${vLabel}`, time: "9:00 AM", dur: "3h", bg: bg(i), travel: "Short drive" },
          { id: `d${i}p1`, emoji: "camera", name: "Scenic viewpoint", time: "2:00 PM · Photo stop", dur: "1.5h", bg: bg(i + 1), travel: null },
          { id: `d${i}p2`, emoji: "restaurant", name: "Dinner", time: "7:30 PM", dur: "1.5h", bg: bg(i + 2), travel: null },
        ];
      }
      days.push({ day: i + 1, date, sub, places });
    }
    return days;
  }


  // Colour-bearing constants live in the component so they follow the
  // active theme (they were module-level literals before).
  const BG_CYCLE = [C.blueBg, C.amberMid, C.greenBg, C.coralBg, C.lilacBg, C.cream2];
  const bg = (i: number) => BG_CYCLE[((i % BG_CYCLE.length) + BG_CYCLE.length) % BG_CYCLE.length];

  // "Plan a trip" is reachable from a wishlist destination, a season alert and
  // a place, so the planner opens on whatever the caller was looking at rather
  // than always on the built-in default.
  const [destination, setDestination] = useState(destParam ?? "");
  // Nothing is preselected — the plan should reflect choices the user made.
  const [selectedVibes, setSelectedVibes] = useState<string[]>([]);
  const [selectedBudget, setSelectedBudget] = useState(-1);
  const [selectedAccomm, setSelectedAccomm] = useState<string[]>([]);
  const [findCompanions, setFindCompanions] = useState(true);
  const [requirements, setRequirements] = useState("");

  const [createItinerary, { isLoading: generating }] = useCreateItineraryMutation();

  // Dates
  const [startDate, setStartDate] = useState(DEFAULT_START);
  const [endDate, setEndDate] = useState(DEFAULT_END);
  const [datePickerFor, setDatePickerFor] = useState<"start" | "end" | null>(null);
  const [tempYear, setTempYear] = useState(DEFAULT_START.getFullYear());
  const [tempMonth, setTempMonth] = useState(DEFAULT_START.getMonth());
  const [tempDay, setTempDay] = useState(DEFAULT_START.getDate());

  const generate = async () => {
    if (generating) return;
    const dest = destination.trim();
    // Each required field reports itself and the form scrolls to the first gap,
    // instead of one alert at a time.
    const ok = form.run([
      { key: "destination", ok: dest.length > 0, message: "Where are you going?" },
      {
        key: "dates",
        ok: !isPast(startDate) && endDate.getTime() > startDate.getTime(),
        message: isPast(startDate)
          ? "A trip can't start in the past."
          : "The return date has to be after the start date.",
      },
      { key: "travellers", ok: travellers.length > 0, message: "Who's travelling?" },
      { key: "vibes", ok: selectedVibes.length > 0, message: "Pick at least one thing you want to do." },
      { key: "budget", ok: selectedBudget >= 0, message: "Choose a budget range." },
      { key: "accomm", ok: selectedAccomm.length > 0, message: "Pick where you'd like to stay." },
    ]);
    if (!ok) return;

    const nDays = Math.max(1, Math.round((endDate.getTime() - startDate.getTime()) / 86400000));
    const shortName = dest.split(",")[0].trim();
    const emoji = selectedVibes.length ? (VIBE_ICON[selectedVibes[0]] ?? "map") : "map";
    const perDay = PER_DAY_BY_BUDGET[selectedBudget] ?? 9000;
    const total = perDay * nDays;
    const days = buildDays(shortName, startDate, nDays, selectedVibes, selectedAccomm[0] ?? "Hotel");
    const placeCount = days.reduce((n, d) => n + d.places.length, 0);
    const summaryBits = [...selectedVibes, BUDGETS[selectedBudget].label];

    try {
      const res = await createItinerary({
        title: `${shortName} · ${nDays} Days`,
        destination: shortName,
        emoji,
        heroColor: "#1a3a5c",
        status: "upcoming",
        dates: `${shortDate(startDate)}–${shortDate(endDate)}`,
        places: placeCount,
        budget: `₹${total.toLocaleString("en-IN")}`,
        summary: summaryBits.filter(Boolean).slice(0, 3).join(" · "),
        days,
        partners: [],
        budgetBreakdown: budgetBreakdown(total),
      }).unwrap();
      const newId = res?.data?.id ?? res?.id;
      if (newId) {
        router.replace({ pathname: "/(app)/personal/itinerary" as any, params: { id: newId } });
      } else {
        router.replace("/(app)/personal/saved-itineraries" as any);
      }
    } catch (e: any) {
      Alert.alert("Couldn't generate", e?.data?.error ?? "Please try again.");
    }
  };

  const openDatePicker = (which: "start" | "end") => {
    const d = which === "start" ? startDate : endDate;
    setTempYear(d.getFullYear());
    setTempMonth(d.getMonth());
    setTempDay(d.getDate());
    setDatePickerFor(which);
  };
  // Earliest selectable day: today for the start, the day after the start for
  // the end. Past days are greyed out in the grid below as well.
  const pickerMin = datePickerFor === "end" ? addDays(startOfDay(startDate), 1) : today();

  const confirmDate = () => {
    const d = startOfDay(new Date(tempYear, tempMonth, tempDay));
    if (d.getTime() < pickerMin.getTime()) {
      Alert.alert(
        datePickerFor === "end" ? "Check the end date" : "Check the start date",
        datePickerFor === "end"
          ? "The trip has to end after it starts."
          : "A trip can't start before today.",
      );
      return;
    }
    if (datePickerFor === "start") {
      setStartDate(d);
      if (startOfDay(endDate).getTime() <= d.getTime()) setEndDate(addDays(d, 1));
    } else {
      setEndDate(d);
    }
    form.clear("dates");
    setDatePickerFor(null);
  };

  // Travellers dropdown
  const [travellers, setTravellers] = useState("");
  const [showTravellers, setShowTravellers] = useState(false);

  // Add custom vibe
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customVibeText, setCustomVibeText] = useState("");
  const [customVibes, setCustomVibes] = useState<string[]>([]);
  const addCustomVibe = () => {
    const v = customVibeText.trim();
    if (v && !VIBES.includes(v) && !customVibes.includes(v)) {
      setCustomVibes((p) => [...p, v]);
      setSelectedVibes((p) => [...p, v]);
    }
    setCustomVibeText("");
    setShowCustomInput(false);
  };

  const toggleVibe = (name: string) => {
    setSelectedVibes((p) => p.includes(name) ? p.filter((x) => x !== name) : [...p, name]);
    form.clear("vibes");
  };
  const toggleAccomm = (a: string) => {
    setSelectedAccomm((p) => p.includes(a) ? p.filter((x) => x !== a) : [...p, a]);
    form.clear("accomm");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />

      {/* Header */}
      <FieldHeader
        title="Plan your trip"
        sub="Let Mango build your itinerary"
        right={
          <View
            style={{
              flexDirection: "row", alignItems: "center", gap: 5,
              backgroundColor: C.coralBg, borderRadius: radius.pill,
              paddingHorizontal: 10, paddingVertical: 5,
            }}
          >
            <Icon name="bolt" size={11} color={C.coralDark} weight="fill" />
            <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: C.coralDark }}>3 left</Text>
          </View>
        }
      />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView ref={form.scrollRef} style={{ flex: 1, backgroundColor: C.cream }} contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        {/* Destination */}
        <Sec title="Where to? *" {...{ anchorProps: form.anchor("destination"), error: form.errors.destination }}>
          <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.lilacLight, borderRadius: 10, paddingHorizontal: 10, flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Icon name="mappin" size={14} color={C.coral} weight="fill" />
            <TextInput
              value={destination}
              onChangeText={(t) => { setDestination(t); form.clear("destination"); }}
              placeholder="e.g. Manali, Himachal Pradesh"
              placeholderTextColor={C.muted}
              style={{ flex: 1, fontSize: 12, color: C.lilac, fontWeight: "600", paddingVertical: 11 }}
            />
          </View>
        </Sec>

        {/* Dates */}
        <Sec title="Dates *" {...{ anchorProps: form.anchor("dates"), error: form.errors.dates }}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {(["start", "end"] as const).map((which) => {
              const lbl = which === "start" ? "Start date" : "End date";
              const val = which === "start" ? formatDate(startDate) : formatDate(endDate);
              return (
                <TouchableOpacity key={which} onPress={() => openDatePicker(which)}
                  style={{ flex: 1, backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 9 }}>
                  <Text style={{ fontSize: 9.5, fontFamily: font.bodyMedium, color: C.muted }}>{lbl}</Text>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 5, marginTop: 2 }}>
                    <Icon name="calendar" size={12} color={C.coral} weight="fill" />
                    <Text style={{ fontSize: 12, fontFamily: font.bodySemi, color: C.text }}>{val}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </Sec>

        {/* Travellers */}
        <Sec title="Travellers *" {...{ anchorProps: form.anchor("travellers"), error: form.errors.travellers }}>
          <TouchableOpacity onPress={() => setShowTravellers(true)}
            style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ fontSize: 12, color: C.text }}>{travellers}</Text>
            <Text style={{ fontSize: 12, color: C.muted }}>▾</Text>
          </TouchableOpacity>
        </Sec>

        {/* Trip Vibe */}
        <Sec title="Trip Vibe (pick multiple) *" {...{ anchorProps: form.anchor("vibes"), error: form.errors.vibes }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
            {[...VIBES, ...customVibes].map((v) => {
              const on = selectedVibes.includes(v);
              const isCustom = customVibes.includes(v);
              return (
                <TouchableOpacity key={v} onPress={() => toggleVibe(v)}
                  style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1.5, borderColor: on ? C.coral : C.border, backgroundColor: on ? C.coral : "#fff", flexDirection: "row", alignItems: "center", gap: 4 }}>
                  <Icon
                    name={VIBE_ICON[v] ?? "sparkle"}
                    size={11}
                    color={on ? t.onAccent : C.muted}
                    weight="fill"
                  />
                  <Text style={{ fontSize: 10.5, fontFamily: on ? font.bodyBold : font.bodySemi, color: on ? t.onAccent : C.muted }}>{v}</Text>
                  {isCustom && (
                    <TouchableOpacity onPress={() => { setCustomVibes((p) => p.filter((c) => c !== v)); setSelectedVibes((p) => p.filter((c) => c !== v)); }} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                      <Icon name="close" size={9} color={on ? "rgba(255,255,255,0.85)" : C.muted} weight="bold" />
                    </TouchableOpacity>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
          {showCustomInput ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 }}>
              <TextInput
                autoFocus
                placeholder="Type custom vibe…"
                placeholderTextColor={C.muted}
                value={customVibeText}
                onChangeText={setCustomVibeText}
                onSubmitEditing={addCustomVibe}
                returnKeyType="done"
                style={{ flex: 1, backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.coral, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, fontSize: 11, color: C.text }}
              />
              <TouchableOpacity onPress={addCustomVibe}
                style={{ backgroundColor: C.coral, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 }}>
                <Text style={{ fontSize: 11, color: "#fff", fontWeight: "600" }}>Add</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { setShowCustomInput(false); setCustomVibeText(""); }}>
                <Icon name="close" size={15} color={C.muted} weight="bold" />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity onPress={() => setShowCustomInput(true)}
              style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8, backgroundColor: C.cream2, borderWidth: 1.5, borderColor: C.border, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5, alignSelf: "flex-start" }}>
              <Text style={{ fontSize: 12, color: C.coral }}>+</Text>
              <Text style={{ fontSize: 10, color: C.coral, fontWeight: "500" }}>Add custom vibe…</Text>
            </TouchableOpacity>
          )}
        </Sec>

        {/* Specific Requirements */}
        <Sec title="Specific Requirements">
          <TextInput
            placeholder="e.g. wheelchair accessible, halal food, child-friendly, no alcohol…"
            placeholderTextColor={C.muted}
            multiline
            numberOfLines={3}
            value={requirements}
            onChangeText={setRequirements}
            style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 10, fontSize: 11, color: C.text, minHeight: 56, textAlignVertical: "top" }}
          />
        </Sec>

        {/* Budget */}
        <Sec title="Budget range *" {...{ anchorProps: form.anchor("budget"), error: form.errors.budget }}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {BUDGETS.map((b, i) => {
              const on = i === selectedBudget;
              return (
                <TouchableOpacity key={b.label} onPress={() => { setSelectedBudget(i); form.clear("budget"); }}
                  style={{ flex: 1, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, borderColor: on ? C.coral : C.border, backgroundColor: on ? C.coral : "#fff", alignItems: "center" }}>
                  <Icon name={b.icon} size={15} color={on ? t.onAccent : C.muted} weight="fill" />
                  <Text style={{ fontSize: 10.5, marginTop: 3, fontFamily: on ? font.bodyBold : font.bodySemi, color: on ? t.onAccent : C.muted }}>{b.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Sec>

        {/* Accommodation */}
        <Sec title="Accommodation preference *" {...{ anchorProps: form.anchor("accomm"), error: form.errors.accomm }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
            {ACCOMM.map((a) => {
              const on = selectedAccomm.includes(a);
              return (
                <TouchableOpacity key={a} onPress={() => toggleAccomm(a)}
                  style={{ flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 11, paddingVertical: 6, borderRadius: radius.pill, borderWidth: 1, borderColor: on ? C.coral : C.border, backgroundColor: on ? C.coral : C.white }}>
                  <Icon name={ACCOMM_ICON[a] ?? "hotel"} size={11} color={on ? t.onAccent : C.muted} weight="fill" />
                  <Text style={{ fontSize: 10.5, fontFamily: on ? font.bodyBold : font.bodySemi, color: on ? t.onAccent : C.muted }}>{a}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Sec>

        {/* Travel with others */}
        <Sec title="Travel with others?">
          <TouchableOpacity onPress={() => setFindCompanions(!findCompanions)}
            style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 12 }}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>Find travel companions</Text>
              <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>Match with people with same dates & destination</Text>
            </View>
            <View style={{ width: 38, height: 22, borderRadius: 11, backgroundColor: findCompanions ? C.coral : "#D4C9BE", justifyContent: "center", paddingHorizontal: 2 }}>
              <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: "#fff", alignSelf: findCompanions ? "flex-end" : "flex-start" }} />
            </View>
          </TouchableOpacity>
        </Sec>

        {/* Info alert */}
        <View style={{ backgroundColor: C.coralBg, borderLeftWidth: 3, borderLeftColor: C.coral, borderRadius: 10, padding: 11, flexDirection: "row", gap: 8, marginBottom: 14 }}>
          <Icon name="bolt" size={14} color={C.coral} weight="fill" />
          <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: C.muted, flex: 1, lineHeight: 16 }}>
            <Text style={{ fontFamily: font.bodyBold, color: C.text }}>Free plan:</Text> 3 AI itinerary builds
            per month. <Text style={{ fontFamily: font.bodyBold, color: C.coralDark }}>Upgrade for unlimited</Text>
          </Text>
        </View>

        {/* CTA */}
        <TouchableOpacity
          onPress={generate}
          disabled={generating}
          style={{ backgroundColor: C.coral, borderRadius: radius.md, padding: 14, alignItems: "center", marginTop: 4, opacity: generating ? 0.6 : 1, flexDirection: "row", justifyContent: "center", gap: 8 }}
          activeOpacity={0.85}
        >
          {generating
            ? <ActivityIndicator size="small" color={t.onAccent} />
            : <Icon name="sparkle" size={15} color={t.onAccent} weight="fill" />}
          <Text style={{ fontSize: 13, fontFamily: font.bodyBold, color: t.onAccent }}>{generating ? "Generating…" : "Generate itinerary"}</Text>
        </TouchableOpacity>
        <View style={{ height: 20 }} />
      </ScrollView>
      </KeyboardAvoidingView>

      {/* Date picker modal */}
      <Modal visible={datePickerFor !== null} transparent animationType="slide" onRequestClose={() => setDatePickerFor(null)}>
        <TouchableOpacity style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }} activeOpacity={1} onPress={() => setDatePickerFor(null)} />
        <View style={{ backgroundColor: "#fff", borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, position: "absolute", bottom: 0, left: 0, right: 0 }}>
          <Text style={{ fontSize: 13, fontWeight: "700", color: C.text, marginBottom: 16, textAlign: "center" }}>
            {datePickerFor === "start" ? "Select Start Date" : "Select End Date"}
          </Text>
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 20 }}>
            {/* Month */}
            <View style={{ flex: 2 }}>
              <Text style={{ fontSize: 9, color: C.muted, marginBottom: 4 }}>MONTH</Text>
              {MONTHS.map((m, i) => {
                const off = new Date(tempYear, i + 1, 0).getTime() < pickerMin.getTime();
                return (
                  <TouchableOpacity key={m} disabled={off} onPress={() => setTempMonth(i)}
                    style={{ paddingVertical: 6, paddingHorizontal: 8, borderRadius: 8, backgroundColor: tempMonth === i ? C.coral : "transparent", marginBottom: 2, opacity: off ? 0.3 : 1 }}>
                    <Text style={{ fontSize: 11, color: tempMonth === i ? "#fff" : C.text }}>{m}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            {/* Day */}
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 9, color: C.muted, marginBottom: 4 }}>DAY</Text>
              <ScrollView style={{ maxHeight: 280 }} showsVerticalScrollIndicator={false}>
                {Array.from({ length: new Date(tempYear, tempMonth + 1, 0).getDate() }, (_, i) => i + 1).map((d) => {
                  const off = new Date(tempYear, tempMonth, d).getTime() < pickerMin.getTime();
                  return (
                    <TouchableOpacity key={d} disabled={off} onPress={() => setTempDay(d)}
                      style={{ paddingVertical: 6, paddingHorizontal: 8, borderRadius: 8, backgroundColor: tempDay === d ? C.coral : "transparent", marginBottom: 2, opacity: off ? 0.3 : 1 }}>
                      <Text style={{ fontSize: 11, color: tempDay === d ? "#fff" : C.text }}>{d}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
            {/* Year */}
            <View style={{ flex: 1.5 }}>
              <Text style={{ fontSize: 9, color: C.muted, marginBottom: 4 }}>YEAR</Text>
              {YEAR_OPTIONS.map((y) => (
                <TouchableOpacity key={y} onPress={() => setTempYear(y)}
                  style={{ paddingVertical: 6, paddingHorizontal: 8, borderRadius: 8, backgroundColor: tempYear === y ? C.coral : "transparent", marginBottom: 2 }}>
                  <Text style={{ fontSize: 11, color: tempYear === y ? "#fff" : C.text }}>{y}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <TouchableOpacity onPress={confirmDate}
            style={{ backgroundColor: C.coral, borderRadius: 12, padding: 13, alignItems: "center" }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>Confirm Date</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Travellers dropdown modal */}
      <Modal visible={showTravellers} transparent animationType="slide" onRequestClose={() => setShowTravellers(false)}>
        <TouchableOpacity style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }} activeOpacity={1} onPress={() => setShowTravellers(false)} />
        <View style={{ backgroundColor: "#fff", borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, position: "absolute", bottom: 0, left: 0, right: 0 }}>
          <Text style={{ fontSize: 13, fontWeight: "700", color: C.text, marginBottom: 14 }}>Who&apos;s travelling?</Text>
          {TRAVELLER_OPTIONS.map((opt) => (
            <TouchableOpacity key={opt} onPress={() => { setTravellers(opt); form.clear("travellers"); setShowTravellers(false); }}
              style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 9 }}>
                <Icon name={TRAVELLER_ICON[opt] ?? "person"} size={16} color={C.coral} weight="fill" />
                <Text style={{ fontSize: 13, fontFamily: font.bodySemi, color: C.text }}>{opt}</Text>
              </View>
              {travellers === opt && <Icon name="check" size={15} color={C.coral} weight="bold" />}
            </TouchableOpacity>
          ))}
          <View style={{ height: 16 }} />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Sec({ title, children, anchorProps, error }: {
  title: string; children: React.ReactNode; anchorProps?: object; error?: string;
}) {
  const C = useFieldColors();
  return (
    <View {...anchorProps} style={{ marginBottom: 16 }}>
      <Text style={{ fontSize: 10, fontWeight: "600", color: C.muted, letterSpacing: 0.7, textTransform: "uppercase", marginBottom: 6, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
        {title}
      </Text>
      {children}
      <FieldError message={error} />
    </View>
  );
}
