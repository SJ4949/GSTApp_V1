import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCreateGroupMutation } from "@/store/apiSlice";
import { FieldError, addDays, isPast, startOfDay, today, tomorrow, useFormValidation } from "./components/formValidation";
import { FieldHeader } from "@/components/ui/FieldHeader";
import { Icon, IconName } from "@/components/ui/Icon";
import { font, radius, space, useTheme } from "@/theme";
import { useFieldColors } from "./tokens";

// ─── shared state type ─────────────────────────────────────────────
export type GroupDraft = {
  name: string;
  destination: string;
  regionType: string;
  trekTrail: string;
  dateFrom: string;
  dateTo: string;
  preferredMonth: string;
  duration: string;
  travelType: string;
  ageGroup: string;
  maxSize: string;
  isPrivate: boolean;
  budget: string;
};

// Labels are the values stored on the group (they go out as `tags`), so they
// stay plain text; the icon for each is a lookup.
const REGION_TYPES = [
  "Mountains", "Beach", "Nature / Forest",
  "Heritage", "City break", "Desert",
  "River / Lake", "Pilgrimage",
];

const REGION_ICON: Record<string, IconName> = {
  "Mountains": "trek_guide", "Beach": "water", "Nature / Forest": "tree",
  "Heritage": "globe", "City break": "company", "Desert": "sun",
  "River / Lake": "boat", "Pilgrimage": "globe",
};
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// Relative to now, so the list never goes stale the way a hardcoded one does.
const YEAR_OPTIONS = [0, 1, 2].map((n) => new Date().getFullYear() + n);
const DURATIONS = ["Weekend (2-3d)", "Week (5-7d)", "Long (8-14d)", "Extended (15d+)"];
const TRAVEL_TYPES = [
  "Co-ed (mixed)", "Men only", "Women only", "Couples only",
  "Family", "Friends", "Solo travellers", "LGBTQ+ friendly",
];

const TRAVEL_ICON: Record<string, IconName> = {
  "Co-ed (mixed)": "users", "Men only": "person", "Women only": "person",
  "Couples only": "couple", "Family": "kids", "Friends": "users",
  "Solo travellers": "person", "LGBTQ+ friendly": "heart",
};
const AGE_GROUPS = ["18–25", "25–35", "35–50", "50+", "Any age"];
const SIZE_OPTIONS = ["2", "4", "6", "10", "15", "20", "30", "50", "100", "No limit"];
const BUDGETS = ["Budget", "Mid-range", "Luxury"];
const BUDGET_ICON: Record<string, IconName> = {
  "Budget": "wallet", "Mid-range": "money", "Luxury": "crown",
};
const STEPS = [
  { label: "Destination & Dates" },
  { label: "People & Type" },
  { label: "Review & Launch" },
];

// Validation per step — one entry per required field so the form can point at
// the first thing that needs attention, the way the business wizards do.
function step1Checks(d: GroupDraft) {
  const from = parseDate(d.dateFrom);
  const to = parseDate(d.dateTo);
  return [
    { key: "name", ok: d.name.trim().length > 0, message: "Give your group a name." },
    { key: "destination", ok: d.destination.trim().length > 0, message: "Where is this group heading?" },
    { key: "dateFrom", ok: !!from && !isPast(from), message: "Start date can't be in the past." },
    { key: "dateTo", ok: !!to && !!from && to.getTime() > from.getTime(), message: "End date must be after the start date." },
    { key: "duration", ok: d.duration.length > 0, message: "Pick a trip length." },
  ];
}
function step2Checks(d: GroupDraft) {
  return [
    { key: "travelType", ok: d.travelType.length > 0, message: "Choose who this group is for." },
    { key: "ageGroup", ok: d.ageGroup.length > 0, message: "Pick an age group." },
    { key: "maxSize", ok: d.maxSize.length > 0, message: "Set a maximum group size." },
    { key: "budget", ok: d.budget.length > 0, message: "Pick a budget range." },
  ];
}

function pad(n: number) { return String(n).padStart(2, "0"); }
function formatDate(d: Date) {
  return `${MONTHS[d.getMonth()]} ${pad(d.getDate())}, ${d.getFullYear()}`;
}
// "Jun 14, 2025" -> Date, or null when it can't be read.
function parseDate(s: string): Date | null {
  const parts = s.replace(/,/g, "").trim().split(/\s+/);
  const m = MONTHS.indexOf(parts[0]);
  if (m < 0) return null;
  const day = parseInt(parts[1]);
  const year = parseInt(parts[2]);
  if (!day || !year) return null;
  return new Date(year, m, day);
}
// "Jun 14, 2025" -> "2025-06-14" (backend expects YYYY-MM-DD)
function toISODate(s: string): string {
  const parts = s.replace(/,/g, "").trim().split(/\s+/);
  const m = MONTHS.indexOf(parts[0]);
  if (m < 0) return "";
  const day = parseInt(parts[1]) || 1;
  const year = parseInt(parts[2]) || new Date().getFullYear();
  return `${year}-${pad(m + 1)}-${pad(day)}`;
}

export default function CreateGroupScreen() {
  const C = useFieldColors();
  const { t } = useTheme();
  const [step, setStep] = useState(0);
  const [createGroup] = useCreateGroupMutation();
  const [launching, setLaunching] = useState(false);
  // Nothing is pre-filled: the user picks every value. Dates start at today and
  // tomorrow because a trip cannot begin in the past.
  const [draft, setDraft] = useState<GroupDraft>({
    name: "",
    destination: "",
    regionType: "",
    trekTrail: "",
    dateFrom: formatDate(today()),
    dateTo: formatDate(tomorrow()),
    preferredMonth: "",
    duration: "",
    travelType: "",
    ageGroup: "",
    maxSize: "",
    isPrivate: false,
    budget: "",
  });

  const v = useFormValidation();

  const set = (key: keyof GroupDraft, val: string | boolean) => {
    setDraft((p) => ({ ...p, [key]: val }));
    v.clear(key);
  };

  // Date picker state
  const now = today();
  const [datePickerFor, setDatePickerFor] = useState<"from" | "to" | null>(null);
  const [tempYear, setTempYear] = useState(now.getFullYear());
  const [tempMonth, setTempMonth] = useState(now.getMonth());
  const [tempDay, setTempDay] = useState(now.getDate());

  const openDatePicker = (which: "from" | "to") => {
    const parsed = parseDate(which === "from" ? draft.dateFrom : draft.dateTo);
    const d = parsed ?? (which === "from" ? now : tomorrow());
    setTempMonth(d.getMonth());
    setTempDay(d.getDate());
    setTempYear(d.getFullYear());
    setDatePickerFor(which);
  };

  // The earliest day the picker will accept: today for the start date, and the
  // day after the start date for the end date.
  const pickerMin = (() => {
    if (datePickerFor !== "to") return now;
    const from = parseDate(draft.dateFrom);
    return from ? addDays(startOfDay(from), 1) : tomorrow();
  })();

  const confirmDate = () => {
    const d = startOfDay(new Date(tempYear, tempMonth, tempDay));
    if (d.getTime() < pickerMin.getTime()) {
      Alert.alert(
        datePickerFor === "to" ? "Check the end date" : "Check the start date",
        datePickerFor === "to"
          ? "The trip has to end after it starts."
          : "A trip can't start before today.",
      );
      return;
    }
    const formatted = formatDate(d);
    if (datePickerFor === "from") {
      set("dateFrom", formatted);
      // Keep the range valid when the new start overtakes the end.
      const to = parseDate(draft.dateTo);
      if (!to || startOfDay(to).getTime() <= d.getTime()) set("dateTo", formatDate(addDays(d, 1)));
    } else {
      set("dateTo", formatted);
    }
    setDatePickerFor(null);
  };

  const tryNext = () => {
    // Failing fields get an inline message and the form scrolls to the first
    // one, rather than an alert that doesn't say which field is missing.
    if (step === 0 && !v.run(step1Checks(draft))) return;
    if (step === 1 && !v.run(step2Checks(draft))) return;
    v.reset();
    setStep(step + 1);
  };

  const launch = async () => {
    if (launching) return;
    setLaunching(true);
    try {
      const maxMembers = draft.maxSize === "No limit" ? 100 : parseInt(draft.maxSize) || 10;
      const name = draft.name.trim();
      const res = await createGroup({
        name,
        destination: draft.destination.trim(),
        startDate: toISODate(draft.dateFrom),
        endDate: toISODate(draft.dateTo),
        maxMembers,
        visibility: draft.isPrivate ? "private" : "open",
        tags: [draft.travelType, draft.ageGroup, draft.regionType].filter(Boolean),
        coverEmoji: REGION_ICON[draft.regionType] ?? "trek_guide",
        coverColor: "#1a3a5c",
        description: [draft.duration, draft.budget, draft.travelType].filter(Boolean).join(" · "),
      }).unwrap();
      const newId = res?.data?.id ?? res?.id;
      if (newId) {
        router.replace({ pathname: "/(app)/personal/group-chat" as any, params: { groupId: newId, groupName: name } });
      } else {
        router.replace("/(app)/(personal-tabs)/groups" as any);
      }
    } catch (e: any) {
      Alert.alert("Couldn't create group", e?.data?.error ?? "Please try again.");
      setLaunching(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />

      <FieldHeader
        title="Create a group"
        sub={`Step ${step + 1} of 3 · ${STEPS[step].label}`}
        onBack={() => (step > 0 ? setStep(step - 1) : router.back())}
        divider={false}
      />
      {/* Progress rail */}
      <View style={{ flexDirection: "row", gap: 4, paddingHorizontal: space.lg, paddingBottom: 12 }}>
        {STEPS.map((_, i) => (
          <View key={i} style={{ flex: 1, height: 3, borderRadius: 2,
            backgroundColor: i <= step ? C.coral : C.cream2 }} />
        ))}
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView ref={v.scrollRef} style={{ flex: 1, backgroundColor: C.cream }} contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        {/* ── STEP 1: Destination & Dates ── */}
        {step === 0 && (
          <>
            <FGroup label="Group Name" required {...{ anchorProps: v.anchor("name"), error: v.errors.name }}>
              <TextInput
                value={draft.name}
                onChangeText={(t) => set("name", t)}
                placeholder="e.g. Manali Mountain Seekers"
                placeholderTextColor={C.muted}
                style={inputStyle}
              />
            </FGroup>

            {/* This was a picker with no handler, so a required field could
                never be changed and every group was created in Manali. */}
            <FGroup label="Destination" required {...{ anchorProps: v.anchor("destination"), error: v.errors.destination }}>
              <TextInput
                value={draft.destination}
                onChangeText={(t) => set("destination", t)}
                placeholder="e.g. Manali, Himachal Pradesh"
                placeholderTextColor={C.muted}
                style={inputStyle}
              />
            </FGroup>

            <SecDiv>Or choose region type (if unsure)</SecDiv>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginBottom: 12 }}>
              {REGION_TYPES.map((r) => {
                const on = r === draft.regionType;
                return (
                  <TouchableOpacity key={r} onPress={() => set("regionType", r)}
                    style={{ flexDirection: "row", alignItems: "center", gap: 5,
                      paddingHorizontal: 11, paddingVertical: 6, borderRadius: radius.pill, borderWidth: 1,
                      borderColor: on ? C.coral : C.border, backgroundColor: on ? C.coral : C.white }}>
                    <Icon name={REGION_ICON[r] ?? "mappin"} size={11} color={on ? t.onAccent : C.muted} weight="fill" />
                    <Text style={{ fontSize: 10.5, fontFamily: on ? font.bodyBold : font.bodySemi, color: on ? t.onAccent : C.muted }}>{r}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <SecDiv>Specific trek / trail (optional)</SecDiv>
            <TextInput
              value={draft.trekTrail}
              onChangeText={(t) => set("trekTrail", t)}
              placeholder="Spiti, Kheerganga, Hampta Pass…"
              placeholderTextColor={C.muted}
              style={[inputStyle, { marginBottom: 12 }]}
            />

            <View style={{ flexDirection: "row", gap: 8, marginBottom: 4 }}>
              <FGroup label="From date" required style={{ flex: 1 }} {...{ anchorProps: v.anchor("dateFrom"), error: v.errors.dateFrom }}>
                <TouchableOpacity style={inputStyle} onPress={() => openDatePicker("from")}>
                  <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: C.muted }}>Start date</Text>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 5, marginTop: 2 }}>
                    <Icon name="calendar" size={12} color={C.coral} weight="fill" />
                    <Text style={{ fontSize: 12, fontFamily: font.bodySemi, color: C.text }}>{draft.dateFrom}</Text>
                  </View>
                </TouchableOpacity>
              </FGroup>
              <FGroup label="To date" required style={{ flex: 1 }} {...{ anchorProps: v.anchor("dateTo"), error: v.errors.dateTo }}>
                <TouchableOpacity style={inputStyle} onPress={() => openDatePicker("to")}>
                  <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: C.muted }}>End date</Text>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 5, marginTop: 2 }}>
                    <Icon name="calendar" size={12} color={C.coral} weight="fill" />
                    <Text style={{ fontSize: 12, fontFamily: font.bodySemi, color: C.text }}>{draft.dateTo}</Text>
                  </View>
                </TouchableOpacity>
              </FGroup>
            </View>

            <SecDiv>Or preferred month (if dates flexible)</SecDiv>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
              {MONTHS.map((m) => {
                const on = m === draft.preferredMonth;
                return (
                  <TouchableOpacity key={m} onPress={() => set("preferredMonth", m)}
                    style={{ paddingHorizontal: 11, paddingVertical: 6, borderRadius: radius.pill, borderWidth: 1,
                      borderColor: on ? C.coral : C.border, backgroundColor: on ? C.coral : C.white }}>
                    <Text style={{ fontSize: 10.5, fontFamily: on ? font.bodyBold : font.bodySemi, color: on ? t.onAccent : C.muted }}>{m}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <FGroup label="Duration of vacation" required {...{ anchorProps: v.anchor("duration"), error: v.errors.duration }}>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
                {DURATIONS.map((d) => {
                  const on = d === draft.duration;
                  return (
                    <TouchableOpacity key={d} onPress={() => set("duration", d)}
                      style={{ paddingHorizontal: 11, paddingVertical: 6, borderRadius: radius.pill, borderWidth: 1,
                        borderColor: on ? C.coral : C.border, backgroundColor: on ? C.coral : C.white }}>
                      <Text style={{ fontSize: 10.5, fontFamily: on ? font.bodyBold : font.bodySemi, color: on ? t.onAccent : C.muted }}>{d}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </FGroup>
          </>
        )}

        {/* ── STEP 2: People & Type ── */}
        {step === 1 && (
          <>
            <View {...v.anchor("travelType")}>
              <SecDiv style={{ marginTop: 0 }}>Travel type <Req /></SecDiv>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginBottom: 14 }}>
              {TRAVEL_TYPES.map((opt) => {
                const on = opt === draft.travelType;
                return (
                  <TouchableOpacity key={opt} onPress={() => set("travelType", opt)}
                    style={{ flexDirection: "row", alignItems: "center", gap: 5,
                      paddingHorizontal: 11, paddingVertical: 6, borderRadius: radius.pill, borderWidth: 1,
                      borderColor: on ? C.coral : C.border, backgroundColor: on ? C.coral : C.white }}>
                    <Icon name={TRAVEL_ICON[opt] ?? "users"} size={11} color={on ? t.onAccent : C.muted} weight="fill" />
                    <Text style={{ fontSize: 10.5, fontFamily: on ? font.bodyBold : font.bodySemi, color: on ? t.onAccent : C.muted }}>{opt}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
              <FieldError message={v.errors.travelType} />
            </View>

            <View {...v.anchor("ageGroup")}>
              <SecDiv>Age group <Req /></SecDiv>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginBottom: 14 }}>
              {AGE_GROUPS.map((a) => {
                const on = a === draft.ageGroup;
                return (
                  <TouchableOpacity key={a} onPress={() => set("ageGroup", a)}
                    style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, borderWidth: 1,
                      borderColor: on ? C.coral : C.border, backgroundColor: on ? C.coral : C.white }}>
                    <Text style={{ fontSize: 10.5, fontFamily: on ? font.bodyBold : font.bodySemi, color: on ? t.onAccent : C.muted }}>{a}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
              <FieldError message={v.errors.ageGroup} />
            </View>

            <View {...v.anchor("maxSize")}>
              <SecDiv>Max group size <Req /></SecDiv>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginBottom: 14 }}>
              {SIZE_OPTIONS.map((s) => {
                const on = s === draft.maxSize;
                return (
                  <TouchableOpacity key={s} onPress={() => set("maxSize", s)}
                    style={{ minWidth: 48, paddingVertical: 9, paddingHorizontal: 8, borderRadius: radius.md, alignItems: "center",
                      borderWidth: 1, borderColor: on ? C.coral : C.border, backgroundColor: on ? C.coral : C.white }}>
                    <Text style={{ fontSize: 11, fontFamily: on ? font.bodyBold : font.bodySemi, color: on ? t.onAccent : C.muted }}>{s}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
              <FieldError message={v.errors.maxSize} />
            </View>

            {/* Private toggle */}
            <TouchableOpacity onPress={() => set("isPrivate", !draft.isPrivate)}
              style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#fff",
                borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 12, marginBottom: 14 }}>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Icon name={draft.isPrivate ? "lock" : "globe"} size={13} color={draft.isPrivate ? C.navy : C.green} weight="fill" />
                  <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: C.text }}>Private group (friends only)</Text>
                </View>
                <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>Only invited members can join · No external join requests</Text>
              </View>
              <View style={{ width: 38, height: 22, borderRadius: 11, backgroundColor: draft.isPrivate ? C.coral : "#D4C9BE", justifyContent: "center", paddingHorizontal: 2 }}>
                <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: "#fff",
                  alignSelf: draft.isPrivate ? "flex-end" : "flex-start",
                  shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 2, elevation: 2 }} />
              </View>
            </TouchableOpacity>

            <View {...v.anchor("budget")}>
              <SecDiv>Trip budget range (per person)</SecDiv>
            <View style={{ flexDirection: "row", gap: 7 }}>
              {BUDGETS.map((b) => {
                const on = b === draft.budget;
                return (
                  <TouchableOpacity key={b} onPress={() => set("budget", b)}
                    style={{ flex: 1, paddingVertical: 9, borderRadius: radius.pill, alignItems: "center", gap: 3,
                      borderWidth: 1, borderColor: on ? C.amber : C.border, backgroundColor: on ? C.amberMid : C.white }}>
                    <Icon name={BUDGET_ICON[b] ?? "money"} size={13} color={on ? C.amberDark : C.muted} weight="fill" />
                    <Text style={{ fontSize: 10.5, fontFamily: on ? font.bodyBold : font.bodySemi, color: on ? C.amberDark : C.muted }}>{b}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
              <FieldError message={v.errors.budget} />
            </View>
          </>
        )}

        {/* ── STEP 3: Review & Launch ── */}
        {step === 2 && (
          <>
            {/* Summary card */}
            <View style={{ backgroundColor: C.lilacBg, borderWidth: 1.5, borderColor: C.lilacLight,
              borderRadius: 14, padding: 14, marginBottom: 12 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <Icon name={REGION_ICON[draft.regionType] ?? "trek_guide"} size={26} color={C.coral} weight="fill" />
                <View>
                  <Text style={{ fontSize: 15, fontFamily: font.bodyBold, color: C.navy }} numberOfLines={1}>
                    {draft.name.trim() || "Untitled group"}
                  </Text>
                  <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: C.muted }} numberOfLines={1}>
                    {[draft.destination.trim(), `${draft.dateFrom} – ${draft.dateTo}`, draft.duration]
                      .filter(Boolean)
                      .join(" · ")}
                  </Text>
                </View>
              </View>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                {[
                  ["Travel type", draft.travelType.replace(/\s*\(.*\)/, "")],
                  ["Age group", draft.ageGroup],
                  ["Max size", draft.maxSize + " people"],
                  ["Visibility", draft.isPrivate ? "Private" : "Public"],
                  ["Budget", draft.budget.replace(/^[^ ]+ /, "")],
                  ["Region type", draft.regionType],
                ].map(([label, val]) => (
                  <View key={label} style={{ width: "47%", backgroundColor: "rgba(255,255,255,0.75)", borderRadius: 8, padding: 8 }}>
                    <Text style={{ fontSize: 9, color: C.muted }}>{label}</Text>
                    <Text style={{ fontSize: 11, fontWeight: "600", color: C.navy, marginTop: 1 }}>{val}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Auto-join notice */}
            {!draft.isPrivate && (
              <View style={{ backgroundColor: C.greenBg, borderWidth: 1, borderColor: "#B8E0CF",
                borderRadius: 12, padding: 12, flexDirection: "row", gap: 10, marginBottom: 10 }}>
                <Icon name="bolt" size={17} color={C.amberDark} weight="fill" />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 11, fontWeight: "700", color: C.green, marginBottom: 2 }}>Auto-join is ON</Text>
                  <Text style={{ fontSize: 10, color: C.green, lineHeight: 16 }}>
                    Users whose profile matches ALL your criteria will be automatically added to the group without needing approval. Private groups disable auto-join.
                  </Text>
                </View>
              </View>
            )}

            {/* Equal membership notice */}
            <View style={{ backgroundColor: C.lilacBg, borderWidth: 1, borderColor: C.lilacLight,
              borderRadius: 12, padding: 11, flexDirection: "row", gap: 8, marginBottom: 10 }}>
              <Icon name="users" size={14} color={C.lilac} weight="fill" />
              <Text style={{ fontSize: 10, color: C.lilac, lineHeight: 15, flex: 1 }}>
                <Text style={{ fontWeight: "700" }}>Equal membership:</Text> All members have equal standing. There is no admin. Decisions like removing a member require a {">"}50% group vote.
              </Text>
            </View>

            {/* Group ID preview */}
            <View style={{ backgroundColor: C.ink, borderRadius: 12, padding: 14, marginBottom: 10 }}>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", marginBottom: 4 }}>Your group will get an ID like</Text>
              <Text style={{ fontSize: 22, fontWeight: "900", color: C.amber, letterSpacing: 3 }}>MNL-7X4Q</Text>
              <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.4)", marginTop: 4 }}>Share this ID via chat or link to invite friends</Text>
            </View>
          </>
        )}

        <View style={{ height: 16 }} />
      </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom bar */}
      <View style={{ flexDirection: "row", gap: 10, padding: 14, borderTopWidth: 1, borderTopColor: C.border, backgroundColor: "#fff" }}>
        <TouchableOpacity onPress={() => (step > 0 ? setStep(step - 1) : router.back())}
          style={{ paddingHorizontal: 16, paddingVertical: 11, borderRadius: 10, borderWidth: 1.5, borderColor: C.border }}>
          <Text style={{ fontSize: 12, color: C.muted }}>{step === 0 ? "Cancel" : "Back"}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={step < 2 ? tryNext : launch}
          style={{ flex: 1, backgroundColor: C.lilac, borderRadius: 10, padding: 12, alignItems: "center" }}
          activeOpacity={0.85}>
          <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>
            {step === 0 ? "Next: People & group type"
              : step === 1 ? "Next: Review & create"
              : "Launch group"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Date picker modal */}
      <Modal visible={datePickerFor !== null} transparent animationType="slide" onRequestClose={() => setDatePickerFor(null)}>
        <TouchableOpacity style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }} activeOpacity={1} onPress={() => setDatePickerFor(null)} />
        <View style={{ backgroundColor: "#fff", borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, position: "absolute", bottom: 0, left: 0, right: 0 }}>
          <Text style={{ fontSize: 13, fontWeight: "700", color: C.text, marginBottom: 16, textAlign: "center" }}>
            {datePickerFor === "from" ? "Select From Date" : "Select To Date"}
          </Text>
          {/* Anything earlier than pickerMin is greyed out and unselectable, so
              a past trip date can't be chosen in the first place. */}
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 20 }}>
            {/* Month */}
            <View style={{ flex: 2 }}>
              <Text style={{ fontSize: 9, color: C.muted, marginBottom: 4 }}>MONTH</Text>
              {MONTHS.map((m, i) => {
                const lastOfMonth = new Date(tempYear, i + 1, 0);
                const off = lastOfMonth.getTime() < pickerMin.getTime();
                return (
                  <TouchableOpacity key={m} disabled={off} onPress={() => setTempMonth(i)}
                    style={{ paddingVertical: 6, paddingHorizontal: 8, borderRadius: 8, backgroundColor: tempMonth === i ? C.lilac : "transparent", marginBottom: 2, opacity: off ? 0.3 : 1 }}>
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
                      style={{ paddingVertical: 6, paddingHorizontal: 8, borderRadius: 8, backgroundColor: tempDay === d ? C.lilac : "transparent", marginBottom: 2, opacity: off ? 0.3 : 1 }}>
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
                  style={{ paddingVertical: 6, paddingHorizontal: 8, borderRadius: 8, backgroundColor: tempYear === y ? C.lilac : "transparent", marginBottom: 2 }}>
                  <Text style={{ fontSize: 11, color: tempYear === y ? "#fff" : C.text }}>{y}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <TouchableOpacity onPress={confirmDate}
            style={{ backgroundColor: C.lilac, borderRadius: 12, padding: 13, alignItems: "center" }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>Confirm Date</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ─── small helpers ─────────────────────────────────────────────────
const inputStyle: any = {
  backgroundColor: "#fff",
  borderWidth: 1.5,
  borderColor: "#E8E0D5",
  borderRadius: 10,
  padding: 10,
  fontSize: 12,
  color: "#1C2B3A",
  minHeight: 38,
};

function Req() {
  const C = useFieldColors();
  return <Text style={{ color: C.amber }}>*</Text>;
}

function SecDiv({ children, style }: { children: React.ReactNode; style?: object }) {
  const C = useFieldColors();
  return (
    <View style={[{ marginTop: 8, marginBottom: 8, borderBottomWidth: 1, borderBottomColor: C.border, paddingBottom: 4 }, style]}>
      <Text style={{ fontSize: 10, fontWeight: "600", letterSpacing: 0.7, textTransform: "uppercase", color: C.muted }}>
        {children}
      </Text>
    </View>
  );
}

function FGroup({ label, required, children, style, anchorProps, error }: {
  label: string; required?: boolean; children: React.ReactNode; style?: object;
  anchorProps?: object; error?: string;
}) {
  const C = useFieldColors();
  return (
    <View {...anchorProps} style={[{ marginBottom: 12 }, style]}>
      <Text style={{ fontSize: 10, fontWeight: "600", letterSpacing: 0.6, textTransform: "uppercase", color: C.muted, marginBottom: 4 }}>
        {label} {required && <Req />}
      </Text>
      {children}
      <FieldError message={error} />
    </View>
  );
}
