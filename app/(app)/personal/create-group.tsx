import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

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

const REGION_TYPES = [
  "🏔️ Mountains", "🏖️ Beach", "🌿 Nature / Forest",
  "🏛️ Heritage", "🌆 City break", "🏜️ Desert",
  "🌊 River / Lake", "🛕 Pilgrimage",
];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DURATIONS = ["Weekend (2-3d)", "Week (5-7d)", "Long (8-14d)", "Extended (15d+)"];
const TRAVEL_TYPES = [
  "👫 Co-ed (mixed)", "♂ Men only", "♀ Women only", "💑 Couples only",
  "👨‍👩‍👧 Family", "👯 Friends", "🧍 Solo travellers", "🌈 LGBTQ+ friendly",
];
const AGE_GROUPS = ["18–25", "25–35", "35–50", "50+", "Any age"];
const SIZE_OPTIONS = ["2", "4", "6", "10", "15", "20", "30", "50", "100", "No limit"];
const BUDGETS = ["💚 Budget", "💛 Mid-range", "💜 Luxury"];
const STEPS = [
  { label: "Destination & Dates" },
  { label: "People & Type" },
  { label: "Review & Launch" },
];

// Validation per step
function step1Valid(d: GroupDraft) {
  return d.name.trim().length > 0 && d.destination.trim().length > 0 && d.dateFrom.length > 0 && d.dateTo.length > 0 && d.duration.length > 0;
}
function step2Valid(d: GroupDraft) {
  return d.travelType.length > 0 && d.ageGroup.length > 0 && d.maxSize.length > 0;
}

function pad(n: number) { return String(n).padStart(2, "0"); }
function formatDate(d: Date) {
  return `${MONTHS[d.getMonth()]} ${pad(d.getDate())}, ${d.getFullYear()}`;
}

export default function CreateGroupScreen() {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<GroupDraft>({
    name: "Manali Mountain Seekers 🏔️",
    destination: "📍 Manali, Himachal Pradesh",
    regionType: "🏔️ Mountains",
    trekTrail: "",
    dateFrom: "Jun 14, 2025",
    dateTo: "Jun 20, 2025",
    preferredMonth: "Jun",
    duration: "Week (5-7d)",
    travelType: "👫 Co-ed (mixed)",
    ageGroup: "25–35",
    maxSize: "6",
    isPrivate: false,
    budget: "💛 Mid-range",
  });

  const set = (key: keyof GroupDraft, val: string | boolean) =>
    setDraft((p) => ({ ...p, [key]: val }));

  // Date picker state
  const [datePickerFor, setDatePickerFor] = useState<"from" | "to" | null>(null);
  const [tempYear, setTempYear] = useState(2025);
  const [tempMonth, setTempMonth] = useState(5);
  const [tempDay, setTempDay] = useState(14);

  const openDatePicker = (which: "from" | "to") => {
    const parts = (which === "from" ? draft.dateFrom : draft.dateTo).split(/[\s,]+/);
    const mIdx = MONTHS.indexOf(parts[0]);
    const day = parseInt(parts[1]) || 14;
    const year = parseInt(parts[2]) || 2025;
    setTempMonth(mIdx >= 0 ? mIdx : 5);
    setTempDay(day);
    setTempYear(year);
    setDatePickerFor(which);
  };
  const confirmDate = () => {
    const d = new Date(tempYear, tempMonth, tempDay);
    const formatted = formatDate(d);
    if (datePickerFor === "from") set("dateFrom", formatted);
    else set("dateTo", formatted);
    setDatePickerFor(null);
  };

  const tryNext = () => {
    if (step === 0 && !step1Valid(draft)) {
      Alert.alert("Missing fields", "Please fill in Group Name, Destination, Dates, and Duration to proceed.");
      return;
    }
    if (step === 1 && !step2Valid(draft)) {
      Alert.alert("Missing fields", "Please select Travel Type, Age Group and Max Group Size to proceed.");
      return;
    }
    setStep(step + 1);
  };

  const launch = () => {
    router.replace({ pathname: "/(app)/personal/group-discovery", params: { newGroup: "1" } } as any);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: P.lilac }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={P.lilac} />

      {/* Header */}
      <View style={{ backgroundColor: P.lilac, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 14 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <TouchableOpacity onPress={() => (step > 0 ? setStep(step - 1) : router.back())}>
            <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 15, fontWeight: "700", color: "#fff" }}>Create a Group</Text>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.65)" }}>
              Step {step + 1} of 3 · {STEPS[step].label}
            </Text>
          </View>
        </View>
        {/* Progress bar */}
        <View style={{ flexDirection: "row", gap: 4 }}>
          {STEPS.map((_, i) => (
            <View key={i} style={{ flex: 1, height: 3, borderRadius: 2,
              backgroundColor: i <= step ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.2)" }} />
          ))}
        </View>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView style={{ flex: 1, backgroundColor: P.cream }} contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        {/* ── STEP 1: Destination & Dates ── */}
        {step === 0 && (
          <>
            <FGroup label="Group Name" required>
              <TextInput
                value={draft.name}
                onChangeText={(v) => set("name", v)}
                placeholder="e.g. Manali Mountain Seekers 🏔️"
                placeholderTextColor={P.muted}
                style={inputStyle}
              />
            </FGroup>

            <FGroup label="Destination" required>
              <TouchableOpacity style={[inputStyle, { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }]}>
                <Text style={{ fontSize: 12, color: P.lilac, fontWeight: "600" }}>{draft.destination}</Text>
                <Text style={{ fontSize: 12, color: P.muted }}>›</Text>
              </TouchableOpacity>
            </FGroup>

            <SecDiv>Or choose region type (if unsure)</SecDiv>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginBottom: 12 }}>
              {REGION_TYPES.map((r) => {
                const on = r === draft.regionType;
                return (
                  <TouchableOpacity key={r} onPress={() => set("regionType", r)}
                    style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1.5,
                      borderColor: on ? P.coral : P.border, backgroundColor: on ? P.coral : "#fff" }}>
                    <Text style={{ fontSize: 10, color: on ? "#fff" : P.muted, fontWeight: on ? "600" : "400" }}>{r}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <SecDiv>Specific trek / trail (optional)</SecDiv>
            <TouchableOpacity style={[inputStyle, { marginBottom: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }]}>
              <Text style={{ fontSize: 12, color: draft.trekTrail ? P.text : P.muted }}>
                {draft.trekTrail || "Search treks — Spiti, Kheerganga, Hampta Pass…"}
              </Text>
              <Text style={{ fontSize: 12, color: P.muted }}>›</Text>
            </TouchableOpacity>

            <View style={{ flexDirection: "row", gap: 8, marginBottom: 4 }}>
              <FGroup label="From date" required style={{ flex: 1 }}>
                <TouchableOpacity style={inputStyle} onPress={() => openDatePicker("from")}>
                  <Text style={{ fontSize: 9, color: P.muted }}>Start date</Text>
                  <Text style={{ fontSize: 12, color: P.text, fontWeight: "500", marginTop: 1 }}>📅 {draft.dateFrom}</Text>
                </TouchableOpacity>
              </FGroup>
              <FGroup label="To date" required style={{ flex: 1 }}>
                <TouchableOpacity style={inputStyle} onPress={() => openDatePicker("to")}>
                  <Text style={{ fontSize: 9, color: P.muted }}>End date</Text>
                  <Text style={{ fontSize: 12, color: P.text, fontWeight: "500", marginTop: 1 }}>📅 {draft.dateTo}</Text>
                </TouchableOpacity>
              </FGroup>
            </View>

            <SecDiv>Or preferred month (if dates flexible)</SecDiv>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
              {MONTHS.map((m) => {
                const on = m === draft.preferredMonth;
                return (
                  <TouchableOpacity key={m} onPress={() => set("preferredMonth", m)}
                    style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1.5,
                      borderColor: on ? P.coral : P.border, backgroundColor: on ? P.coral : "#fff" }}>
                    <Text style={{ fontSize: 10, color: on ? "#fff" : P.muted, fontWeight: on ? "600" : "400" }}>{m}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <FGroup label="Duration of vacation" required>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
                {DURATIONS.map((d) => {
                  const on = d === draft.duration;
                  return (
                    <TouchableOpacity key={d} onPress={() => set("duration", d)}
                      style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1.5,
                        borderColor: on ? P.coral : P.border, backgroundColor: on ? P.coral : "#fff" }}>
                      <Text style={{ fontSize: 10, color: on ? "#fff" : P.muted, fontWeight: on ? "600" : "400" }}>{d}</Text>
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
            <SecDiv style={{ marginTop: 0 }}>Travel type <Req /></SecDiv>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginBottom: 14 }}>
              {TRAVEL_TYPES.map((t) => {
                const on = t === draft.travelType;
                return (
                  <TouchableOpacity key={t} onPress={() => set("travelType", t)}
                    style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1.5,
                      borderColor: on ? P.coral : P.border, backgroundColor: on ? P.coral : "#fff" }}>
                    <Text style={{ fontSize: 10, color: on ? "#fff" : P.muted, fontWeight: on ? "600" : "400" }}>{t}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <SecDiv>Age group <Req /></SecDiv>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginBottom: 14 }}>
              {AGE_GROUPS.map((a) => {
                const on = a === draft.ageGroup;
                return (
                  <TouchableOpacity key={a} onPress={() => set("ageGroup", a)}
                    style={{ paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1.5,
                      borderColor: on ? P.lilac : P.border, backgroundColor: on ? P.lilacBg : "#fff" }}>
                    <Text style={{ fontSize: 10, color: on ? P.lilac : P.muted, fontWeight: on ? "600" : "400" }}>{a}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <SecDiv>Max group size <Req /></SecDiv>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7, marginBottom: 14 }}>
              {SIZE_OPTIONS.map((s) => {
                const on = s === draft.maxSize;
                return (
                  <TouchableOpacity key={s} onPress={() => set("maxSize", s)}
                    style={{ minWidth: 48, paddingVertical: 9, paddingHorizontal: 8, borderRadius: 10, alignItems: "center",
                      borderWidth: 1.5, borderColor: on ? P.lilac : P.border, backgroundColor: on ? P.lilac : "#fff" }}>
                    <Text style={{ fontSize: 11, fontWeight: "700", color: on ? "#fff" : P.muted }}>{s}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Private toggle */}
            <TouchableOpacity onPress={() => set("isPrivate", !draft.isPrivate)}
              style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#fff",
                borderWidth: 1.5, borderColor: P.border, borderRadius: 12, padding: 12, marginBottom: 14 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: P.text }}>🔒 Private Group (Friends only)</Text>
                <Text style={{ fontSize: 10, color: P.muted, marginTop: 1 }}>Only invited members can join · No external join requests</Text>
              </View>
              <View style={{ width: 38, height: 22, borderRadius: 11, backgroundColor: draft.isPrivate ? P.coral : "#D4C9BE", justifyContent: "center", paddingHorizontal: 2 }}>
                <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: "#fff",
                  alignSelf: draft.isPrivate ? "flex-end" : "flex-start",
                  shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 2, elevation: 2 }} />
              </View>
            </TouchableOpacity>

            <SecDiv>Trip budget range (per person)</SecDiv>
            <View style={{ flexDirection: "row", gap: 7 }}>
              {BUDGETS.map((b) => {
                const on = b === draft.budget;
                return (
                  <TouchableOpacity key={b} onPress={() => set("budget", b)}
                    style={{ flex: 1, paddingVertical: 8, borderRadius: 20, alignItems: "center",
                      borderWidth: 1.5, borderColor: on ? P.amber : P.border, backgroundColor: on ? P.amberMid : "#fff" }}>
                    <Text style={{ fontSize: 10, color: on ? P.amberDark : P.muted, fontWeight: on ? "600" : "400" }}>{b}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}

        {/* ── STEP 3: Review & Launch ── */}
        {step === 2 && (
          <>
            {/* Summary card */}
            <View style={{ background: "transparent" as any, backgroundColor: P.lilacBg, borderWidth: 1.5, borderColor: P.lilacLight,
              borderRadius: 14, padding: 14, marginBottom: 12 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <Text style={{ fontSize: 28 }}>🏔️</Text>
                <View>
                  <Text style={{ fontSize: 15, fontWeight: "700", color: P.navy }}>{draft.name.replace(/\s*🏔️\s*$/, "").trim()}</Text>
                  <Text style={{ fontSize: 10, color: P.muted }}>Manali, HP · Jun 14–20 · Week-long</Text>
                </View>
              </View>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
                {[
                  ["Travel type", draft.travelType.replace(/\s*\(.*\)/, "")],
                  ["Age group", draft.ageGroup],
                  ["Max size", draft.maxSize + " people"],
                  ["Visibility", draft.isPrivate ? "🔒 Private" : "🌍 Public"],
                  ["Budget", draft.budget.replace(/^[^ ]+ /, "")],
                  ["Region type", draft.regionType],
                ].map(([label, val]) => (
                  <View key={label} style={{ width: "47%", backgroundColor: "rgba(255,255,255,0.75)", borderRadius: 8, padding: 8 }}>
                    <Text style={{ fontSize: 9, color: P.muted }}>{label}</Text>
                    <Text style={{ fontSize: 11, fontWeight: "600", color: P.navy, marginTop: 1 }}>{val}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Auto-join notice */}
            {!draft.isPrivate && (
              <View style={{ backgroundColor: P.greenBg, borderWidth: 1, borderColor: "#B8E0CF",
                borderRadius: 12, padding: 12, flexDirection: "row", gap: 10, marginBottom: 10 }}>
                <Text style={{ fontSize: 18 }}>⚡</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 11, fontWeight: "700", color: P.green, marginBottom: 2 }}>Auto-join is ON</Text>
                  <Text style={{ fontSize: 10, color: P.green, lineHeight: 16 }}>
                    Users whose profile matches ALL your criteria will be automatically added to the group without needing approval. Private groups disable auto-join.
                  </Text>
                </View>
              </View>
            )}

            {/* Equal membership notice */}
            <View style={{ backgroundColor: P.lilacBg, borderWidth: 1, borderColor: P.lilacLight,
              borderRadius: 12, padding: 11, flexDirection: "row", gap: 8, marginBottom: 10 }}>
              <Text style={{ fontSize: 14 }}>👥</Text>
              <Text style={{ fontSize: 10, color: P.lilac, lineHeight: 15, flex: 1 }}>
                <Text style={{ fontWeight: "700" }}>Equal membership:</Text> All members have equal standing. There is no admin. Decisions like removing a member require a {">"}50% group vote.
              </Text>
            </View>

            {/* Group ID preview */}
            <View style={{ backgroundColor: P.navy, borderRadius: 12, padding: 14, marginBottom: 10 }}>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", marginBottom: 4 }}>Your group will get an ID like</Text>
              <Text style={{ fontSize: 22, fontWeight: "900", color: P.amber, letterSpacing: 3 }}>MNL-7X4Q</Text>
              <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.4)", marginTop: 4 }}>Share this ID via chat or link to invite friends</Text>
            </View>
          </>
        )}

        <View style={{ height: 16 }} />
      </ScrollView>
      </KeyboardAvoidingView>

      {/* Bottom bar */}
      <View style={{ flexDirection: "row", gap: 10, padding: 14, borderTopWidth: 1, borderTopColor: P.border, backgroundColor: "#fff" }}>
        <TouchableOpacity onPress={() => (step > 0 ? setStep(step - 1) : router.back())}
          style={{ paddingHorizontal: 16, paddingVertical: 11, borderRadius: 10, borderWidth: 1.5, borderColor: P.border }}>
          <Text style={{ fontSize: 12, color: P.muted }}>{step === 0 ? "Cancel" : "Back"}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={step < 2 ? tryNext : launch}
          style={{ flex: 1, backgroundColor: P.lilac, borderRadius: 10, padding: 12, alignItems: "center" }}
          activeOpacity={0.85}>
          <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>
            {step === 0 ? "Next: People & Group Type →"
              : step === 1 ? "Next: Review & Create →"
              : "🚀 Launch Group"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Date picker modal */}
      <Modal visible={datePickerFor !== null} transparent animationType="slide" onRequestClose={() => setDatePickerFor(null)}>
        <TouchableOpacity style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }} activeOpacity={1} onPress={() => setDatePickerFor(null)} />
        <View style={{ backgroundColor: "#fff", borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, position: "absolute", bottom: 0, left: 0, right: 0 }}>
          <Text style={{ fontSize: 13, fontWeight: "700", color: P.text, marginBottom: 16, textAlign: "center" }}>
            {datePickerFor === "from" ? "Select From Date" : "Select To Date"}
          </Text>
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 20 }}>
            {/* Month */}
            <View style={{ flex: 2 }}>
              <Text style={{ fontSize: 9, color: P.muted, marginBottom: 4 }}>MONTH</Text>
              {MONTHS.map((m, i) => (
                <TouchableOpacity key={m} onPress={() => setTempMonth(i)}
                  style={{ paddingVertical: 6, paddingHorizontal: 8, borderRadius: 8, backgroundColor: tempMonth === i ? P.lilac : "transparent", marginBottom: 2 }}>
                  <Text style={{ fontSize: 11, color: tempMonth === i ? "#fff" : P.text }}>{m}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {/* Day */}
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 9, color: P.muted, marginBottom: 4 }}>DAY</Text>
              <ScrollView style={{ maxHeight: 280 }} showsVerticalScrollIndicator={false}>
                {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                  <TouchableOpacity key={d} onPress={() => setTempDay(d)}
                    style={{ paddingVertical: 6, paddingHorizontal: 8, borderRadius: 8, backgroundColor: tempDay === d ? P.lilac : "transparent", marginBottom: 2 }}>
                    <Text style={{ fontSize: 11, color: tempDay === d ? "#fff" : P.text }}>{d}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            {/* Year */}
            <View style={{ flex: 1.5 }}>
              <Text style={{ fontSize: 9, color: P.muted, marginBottom: 4 }}>YEAR</Text>
              {[2025, 2026, 2027].map((y) => (
                <TouchableOpacity key={y} onPress={() => setTempYear(y)}
                  style={{ paddingVertical: 6, paddingHorizontal: 8, borderRadius: 8, backgroundColor: tempYear === y ? P.lilac : "transparent", marginBottom: 2 }}>
                  <Text style={{ fontSize: 11, color: tempYear === y ? "#fff" : P.text }}>{y}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <TouchableOpacity onPress={confirmDate}
            style={{ backgroundColor: P.lilac, borderRadius: 12, padding: 13, alignItems: "center" }}>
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
  return <Text style={{ color: P.amber }}>*</Text>;
}

function SecDiv({ children, style }: { children: React.ReactNode; style?: object }) {
  return (
    <View style={[{ marginTop: 8, marginBottom: 8, borderBottomWidth: 1, borderBottomColor: P.border, paddingBottom: 4 }, style]}>
      <Text style={{ fontSize: 10, fontWeight: "600", letterSpacing: 0.7, textTransform: "uppercase", color: P.muted }}>
        {children}
      </Text>
    </View>
  );
}

function FGroup({ label, required, children, style }: {
  label: string; required?: boolean; children: React.ReactNode; style?: object;
}) {
  return (
    <View style={[{ marginBottom: 12 }, style]}>
      <Text style={{ fontSize: 10, fontWeight: "600", letterSpacing: 0.6, textTransform: "uppercase", color: P.muted, marginBottom: 4 }}>
        {label} {required && <Req />}
      </Text>
      {children}
    </View>
  );
}
