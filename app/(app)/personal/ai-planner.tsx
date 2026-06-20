import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const VIBES = [
  "🏔️ Adventure", "🥾 Trekking", "🛕 Temples", "☕ Cafés",
  "📷 Photography", "🏂 Snow sports", "🌊 Rafting", "🪂 Paragliding",
  "🍜 Local food", "🎭 Nightlife", "🌸 Nature walks", "🏕️ Camping",
  "🎵 Festivals", "🧘 Wellness", "🏄 Water sports",
];

const BUDGETS = [
  { label: "💚 Budget", sub: "<₹5k/day" },
  { label: "💛 Mid-range", sub: "₹5–15k/day" },
  { label: "💜 Luxury", sub: "₹15k+/day" },
];

const ACCOMM = ["🏡 Homestay", "🏨 Hotel", "⛺ Camping", "🏠 Hostel"];

const TRAVELLER_OPTIONS = [
  "👤 Solo (1 person)",
  "👫 Couple (2 people)",
  "👨‍👩‍👦 Family (3–4 people)",
  "👥 Group (5+ people)",
];

function pad(n: number) { return String(n).padStart(2, "0"); }
function formatDate(d: Date) {
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return `${months[d.getMonth()]} ${pad(d.getDate())}, ${d.getFullYear()}`;
}

export default function AIPlannerScreen() {
  const [selectedVibes, setSelectedVibes] = useState(["🏔️ Adventure", "🥾 Trekking"]);
  const [selectedBudget, setSelectedBudget] = useState(1);
  const [selectedAccomm, setSelectedAccomm] = useState(["🏡 Homestay"]);
  const [findCompanions, setFindCompanions] = useState(true);
  const [requirements, setRequirements] = useState("");

  // Dates
  const [startDate, setStartDate] = useState(new Date(2025, 5, 14));
  const [endDate, setEndDate] = useState(new Date(2025, 5, 20));
  const [datePickerFor, setDatePickerFor] = useState<"start" | "end" | null>(null);
  const [tempYear, setTempYear] = useState(2025);
  const [tempMonth, setTempMonth] = useState(5);
  const [tempDay, setTempDay] = useState(14);

  const openDatePicker = (which: "start" | "end") => {
    const d = which === "start" ? startDate : endDate;
    setTempYear(d.getFullYear());
    setTempMonth(d.getMonth());
    setTempDay(d.getDate());
    setDatePickerFor(which);
  };
  const confirmDate = () => {
    const d = new Date(tempYear, tempMonth, tempDay);
    if (datePickerFor === "start") setStartDate(d);
    else setEndDate(d);
    setDatePickerFor(null);
  };

  // Travellers dropdown
  const [travellers, setTravellers] = useState(TRAVELLER_OPTIONS[0]);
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

  const toggleVibe = (v: string) =>
    setSelectedVibes((p) => p.includes(v) ? p.filter((x) => x !== v) : [...p, v]);
  const toggleAccomm = (a: string) =>
    setSelectedAccomm((p) => p.includes(a) ? p.filter((x) => x !== a) : [...p, a]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: P.lilac }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={P.lilac} />

      {/* Header */}
      <View style={{ paddingHorizontal: 16, paddingVertical: 14, backgroundColor: P.lilac, flexDirection: "row", alignItems: "center", gap: 10 }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 15, fontWeight: "700", color: "#fff" }}>Plan Your Trip</Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.65)" }}>Let AI build your perfect itinerary</Text>
        </View>
        <View style={{ backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 }}>
          <Text style={{ fontSize: 9, color: "#fff" }}>3 builds left</Text>
        </View>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView style={{ flex: 1, backgroundColor: P.cream }} contentContainerStyle={{ padding: 16 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        {/* Destination */}
        <Sec title="Where to?">
          <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: P.lilacLight, borderRadius: 10, padding: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ fontSize: 12, color: P.lilac, fontWeight: "600" }}>📍 Manali, Himachal Pradesh</Text>
            <Text style={{ fontSize: 12, color: P.muted }}>›</Text>
          </View>
        </Sec>

        {/* Dates */}
        <Sec title="Dates *">
          <View style={{ flexDirection: "row", gap: 8 }}>
            {(["start", "end"] as const).map((which) => {
              const lbl = which === "start" ? "Start date" : "End date";
              const val = which === "start" ? formatDate(startDate) : formatDate(endDate);
              return (
                <TouchableOpacity key={which} onPress={() => openDatePicker(which)}
                  style={{ flex: 1, backgroundColor: "#fff", borderWidth: 1.5, borderColor: P.border, borderRadius: 10, padding: 9 }}>
                  <Text style={{ fontSize: 9, color: P.muted }}>{lbl}</Text>
                  <Text style={{ fontSize: 12, color: P.text, fontWeight: "500", marginTop: 1 }}>📅 {val}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Sec>

        {/* Travellers */}
        <Sec title="Travellers">
          <TouchableOpacity onPress={() => setShowTravellers(true)}
            style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: P.border, borderRadius: 10, padding: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ fontSize: 12, color: P.text }}>{travellers}</Text>
            <Text style={{ fontSize: 12, color: P.muted }}>▾</Text>
          </TouchableOpacity>
        </Sec>

        {/* Trip Vibe */}
        <Sec title="Trip Vibe (pick multiple)">
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
            {[...VIBES, ...customVibes].map((v) => {
              const on = selectedVibes.includes(v);
              const isCustom = customVibes.includes(v);
              return (
                <TouchableOpacity key={v} onPress={() => toggleVibe(v)}
                  style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1.5, borderColor: on ? P.coral : P.border, backgroundColor: on ? P.coral : "#fff", flexDirection: "row", alignItems: "center", gap: 4 }}>
                  <Text style={{ fontSize: 10, color: on ? "#fff" : P.muted, fontWeight: on ? "600" : "400" }}>{v}</Text>
                  {isCustom && (
                    <TouchableOpacity onPress={() => { setCustomVibes((p) => p.filter((c) => c !== v)); setSelectedVibes((p) => p.filter((c) => c !== v)); }} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                      <Text style={{ fontSize: 9, color: on ? "rgba(255,255,255,0.8)" : P.muted }}>✕</Text>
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
                placeholderTextColor={P.muted}
                value={customVibeText}
                onChangeText={setCustomVibeText}
                onSubmitEditing={addCustomVibe}
                returnKeyType="done"
                style={{ flex: 1, backgroundColor: "#fff", borderWidth: 1.5, borderColor: P.coral, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, fontSize: 11, color: P.text }}
              />
              <TouchableOpacity onPress={addCustomVibe}
                style={{ backgroundColor: P.coral, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 }}>
                <Text style={{ fontSize: 11, color: "#fff", fontWeight: "600" }}>Add</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { setShowCustomInput(false); setCustomVibeText(""); }}>
                <Text style={{ fontSize: 16, color: P.muted }}>✕</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity onPress={() => setShowCustomInput(true)}
              style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8, backgroundColor: P.cream2, borderWidth: 1.5, borderColor: P.border, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5, alignSelf: "flex-start" }}>
              <Text style={{ fontSize: 12, color: P.coral }}>+</Text>
              <Text style={{ fontSize: 10, color: P.coral, fontWeight: "500" }}>Add custom vibe…</Text>
            </TouchableOpacity>
          )}
        </Sec>

        {/* Specific Requirements */}
        <Sec title="Specific Requirements">
          <TextInput
            placeholder="e.g. wheelchair accessible, halal food, child-friendly, no alcohol…"
            placeholderTextColor={P.muted}
            multiline
            numberOfLines={3}
            value={requirements}
            onChangeText={setRequirements}
            style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: P.border, borderRadius: 10, padding: 10, fontSize: 11, color: P.text, minHeight: 56, textAlignVertical: "top" }}
          />
        </Sec>

        {/* Budget */}
        <Sec title="Budget range">
          <View style={{ flexDirection: "row", gap: 8 }}>
            {BUDGETS.map((b, i) => {
              const on = i === selectedBudget;
              return (
                <TouchableOpacity key={b.label} onPress={() => setSelectedBudget(i)}
                  style={{ flex: 1, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, borderColor: on ? P.coral : P.border, backgroundColor: on ? P.coral : "#fff", alignItems: "center" }}>
                  <Text style={{ fontSize: 10, color: on ? "#fff" : P.muted, fontWeight: on ? "600" : "400" }}>{b.label}</Text>
                  <Text style={{ fontSize: 8, color: on ? "rgba(255,255,255,0.7)" : P.muted, marginTop: 1 }}>{b.sub}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Sec>

        {/* Accommodation */}
        <Sec title="Accommodation preference">
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
            {ACCOMM.map((a) => {
              const on = selectedAccomm.includes(a);
              return (
                <TouchableOpacity key={a} onPress={() => toggleAccomm(a)}
                  style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, borderWidth: 1.5, borderColor: on ? P.coral : P.border, backgroundColor: on ? P.coral : "#fff" }}>
                  <Text style={{ fontSize: 10, color: on ? "#fff" : P.muted, fontWeight: on ? "600" : "400" }}>{a}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Sec>

        {/* Travel with others */}
        <Sec title="Travel with others?">
          <TouchableOpacity onPress={() => setFindCompanions(!findCompanions)}
            style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#fff", borderWidth: 1.5, borderColor: P.border, borderRadius: 10, padding: 12 }}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text style={{ fontSize: 12, fontWeight: "500", color: P.text }}>Find travel companions</Text>
              <Text style={{ fontSize: 10, color: P.muted, marginTop: 1 }}>Match with people with same dates & destination</Text>
            </View>
            <View style={{ width: 38, height: 22, borderRadius: 11, backgroundColor: findCompanions ? P.coral : "#D4C9BE", justifyContent: "center", paddingHorizontal: 2 }}>
              <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: "#fff", alignSelf: findCompanions ? "flex-end" : "flex-start" }} />
            </View>
          </TouchableOpacity>
        </Sec>

        {/* Info alert */}
        <View style={{ backgroundColor: P.coralBg, borderLeftWidth: 3, borderLeftColor: P.coral, borderRadius: 10, padding: 11, flexDirection: "row", gap: 8, marginBottom: 14 }}>
          <Text style={{ fontSize: 13 }}>⚡</Text>
          <Text style={{ fontSize: 10, color: "#8B3020", flex: 1, lineHeight: 15 }}>
            <Text style={{ fontWeight: "700" }}>Free Plan:</Text> 3 AI itinerary builds per month.{" "}
            <Text style={{ fontWeight: "600", color: P.coral }}>Upgrade for unlimited →</Text>
          </Text>
        </View>

        {/* CTA */}
        <TouchableOpacity
          onPress={() => router.push("/(app)/personal/itinerary")}
          style={{ backgroundColor: P.lilac, borderRadius: 12, padding: 14, alignItems: "center", marginTop: 4 }}
          activeOpacity={0.85}
        >
          <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>✨ Generate AI Itinerary</Text>
        </TouchableOpacity>
        <View style={{ height: 20 }} />
      </ScrollView>
      </KeyboardAvoidingView>

      {/* Date picker modal */}
      <Modal visible={datePickerFor !== null} transparent animationType="slide" onRequestClose={() => setDatePickerFor(null)}>
        <TouchableOpacity style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }} activeOpacity={1} onPress={() => setDatePickerFor(null)} />
        <View style={{ backgroundColor: "#fff", borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, position: "absolute", bottom: 0, left: 0, right: 0 }}>
          <Text style={{ fontSize: 13, fontWeight: "700", color: P.text, marginBottom: 16, textAlign: "center" }}>
            {datePickerFor === "start" ? "Select Start Date" : "Select End Date"}
          </Text>
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 20 }}>
            {/* Month */}
            <View style={{ flex: 2 }}>
              <Text style={{ fontSize: 9, color: P.muted, marginBottom: 4 }}>MONTH</Text>
              {["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map((m, i) => (
                <TouchableOpacity key={m} onPress={() => setTempMonth(i)}
                  style={{ paddingVertical: 6, paddingHorizontal: 8, borderRadius: 8, backgroundColor: tempMonth === i ? P.coral : "transparent", marginBottom: 2 }}>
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
                    style={{ paddingVertical: 6, paddingHorizontal: 8, borderRadius: 8, backgroundColor: tempDay === d ? P.coral : "transparent", marginBottom: 2 }}>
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
                  style={{ paddingVertical: 6, paddingHorizontal: 8, borderRadius: 8, backgroundColor: tempYear === y ? P.coral : "transparent", marginBottom: 2 }}>
                  <Text style={{ fontSize: 11, color: tempYear === y ? "#fff" : P.text }}>{y}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <TouchableOpacity onPress={confirmDate}
            style={{ backgroundColor: P.coral, borderRadius: 12, padding: 13, alignItems: "center" }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: "#fff" }}>Confirm Date</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Travellers dropdown modal */}
      <Modal visible={showTravellers} transparent animationType="slide" onRequestClose={() => setShowTravellers(false)}>
        <TouchableOpacity style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)" }} activeOpacity={1} onPress={() => setShowTravellers(false)} />
        <View style={{ backgroundColor: "#fff", borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, position: "absolute", bottom: 0, left: 0, right: 0 }}>
          <Text style={{ fontSize: 13, fontWeight: "700", color: P.text, marginBottom: 14 }}>Who's travelling?</Text>
          {TRAVELLER_OPTIONS.map((opt) => (
            <TouchableOpacity key={opt} onPress={() => { setTravellers(opt); setShowTravellers(false); }}
              style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: P.border }}>
              <Text style={{ fontSize: 13, color: P.text }}>{opt}</Text>
              {travellers === opt && <Text style={{ fontSize: 14, color: P.coral }}>✓</Text>}
            </TouchableOpacity>
          ))}
          <View style={{ height: 16 }} />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Sec({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ fontSize: 10, fontWeight: "600", color: P.muted, letterSpacing: 0.7, textTransform: "uppercase", marginBottom: 6, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: P.border }}>
        {title}
      </Text>
      {children}
    </View>
  );
}
