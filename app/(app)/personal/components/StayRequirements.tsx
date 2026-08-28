import { StatusBar } from "expo-status-bar";
import React, { useMemo, useState } from "react";
import { Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFieldColors } from "../tokens";

export type StayReq = {
  checkIn: Date;
  checkOut: Date;
  guests: number;
  rooms: number;
  prefs: string[];
};

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const nightsBetween = (a: Date, b: Date) => Math.max(1, Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / 86400000));
const fmtNice = (d: Date) => d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

const PREF_OPTIONS = ["🍳 Breakfast", "🚭 Non-smoking", "🅿️ Parking", "♿ Accessible", "🐾 Pet-friendly", "🌇 Early check-in"];

// ── Bottom-sheet calendar ────────────────────────────────────────────────────
function DateSheet({
  visible,
  title,
  min,
  initial,
  onClose,
  onPick,
}: {
  visible: boolean;
  title: string;
  min: Date;
  initial: Date;
  onClose: () => void;
  onPick: (d: Date) => void;
}) {
  const C = useFieldColors();
  const [cursor, setCursor] = useState(new Date(initial.getFullYear(), initial.getMonth(), 1));

  const cells = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const startWd = first.getDay();
    const daysIn = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    const out: (Date | null)[] = [];
    for (let i = 0; i < startWd; i++) out.push(null);
    for (let d = 1; d <= daysIn; d++) out.push(new Date(cursor.getFullYear(), cursor.getMonth(), d));
    return out;
  }, [cursor]);

  const minDay = startOfDay(min);
  const canPrev = new Date(cursor.getFullYear(), cursor.getMonth(), 1).getTime() > new Date(minDay.getFullYear(), minDay.getMonth(), 1).getTime();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity activeOpacity={1} onPress={onClose} style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" }}>
        <TouchableOpacity activeOpacity={1} onPress={() => {}} style={{ backgroundColor: "#fff", borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 18, paddingBottom: 28 }}>
          <View style={{ alignItems: "center", marginBottom: 6 }}>
            <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: C.border }} />
          </View>
          <Text style={{ fontSize: 14, fontWeight: "700", color: C.navy, textAlign: "center", marginBottom: 12 }}>{title}</Text>

          {/* Month header */}
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <TouchableOpacity
              disabled={!canPrev}
              onPress={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
              style={{ width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center", backgroundColor: canPrev ? C.cream2 : "transparent" }}
            >
              <Text style={{ fontSize: 16, color: canPrev ? C.navy : C.border }}>‹</Text>
            </TouchableOpacity>
            <Text style={{ fontSize: 14, fontWeight: "700", color: C.text }}>
              {MONTHS[cursor.getMonth()]} {cursor.getFullYear()}
            </Text>
            <TouchableOpacity
              onPress={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
              style={{ width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center", backgroundColor: C.cream2 }}
            >
              <Text style={{ fontSize: 16, color: C.navy }}>›</Text>
            </TouchableOpacity>
          </View>

          {/* Weekday row */}
          <View style={{ flexDirection: "row", marginBottom: 4 }}>
            {WEEKDAYS.map((w) => (
              <Text key={w} style={{ flex: 1, textAlign: "center", fontSize: 10, fontWeight: "600", color: C.muted }}>{w}</Text>
            ))}
          </View>

          {/* Day grid */}
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {cells.map((d, i) => {
              if (!d) return <View key={i} style={{ width: `${100 / 7}%`, height: 40 }} />;
              const disabled = startOfDay(d).getTime() < minDay.getTime();
              const isSel = sameDay(d, initial);
              return (
                <View key={i} style={{ width: `${100 / 7}%`, height: 40, alignItems: "center", justifyContent: "center" }}>
                  <TouchableOpacity
                    disabled={disabled}
                    onPress={() => { onPick(startOfDay(d)); onClose(); }}
                    style={{
                      width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center",
                      backgroundColor: isSel ? C.navy : "transparent",
                    }}
                  >
                    <Text style={{ fontSize: 13, color: disabled ? C.border : isSel ? "#fff" : C.text, fontWeight: isSel ? "700" : "400" }}>
                      {d.getDate()}
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

// ── Stepper ──────────────────────────────────────────────────────────────────
function Stepper({ label, sub, value, min, max, onChange }: { label: string; sub: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  const C = useFieldColors();
  const btn = (dir: -1 | 1, disabled: boolean) => (
    <TouchableOpacity
      disabled={disabled}
      onPress={() => onChange(value + dir)}
      style={{ width: 34, height: 34, borderRadius: 17, borderWidth: 1.5, borderColor: disabled ? C.border : C.navy, alignItems: "center", justifyContent: "center" }}
    >
      <Text style={{ fontSize: 18, color: disabled ? C.border : C.navy, fontWeight: "700", lineHeight: 20 }}>{dir === 1 ? "+" : "−"}</Text>
    </TouchableOpacity>
  );
  return (
    <View style={{ flexDirection: "row", alignItems: "center", paddingVertical: 12 }}>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 13, fontWeight: "600", color: C.text }}>{label}</Text>
        <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>{sub}</Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
        {btn(-1, value <= min)}
        <Text style={{ fontSize: 15, fontWeight: "700", color: C.navy, minWidth: 20, textAlign: "center" }}>{value}</Text>
        {btn(1, value >= max)}
      </View>
    </View>
  );
}

// ── Main gate ────────────────────────────────────────────────────────────────
export default function StayRequirements({
  listing,
  onBack,
  onContinue,
  onSkip,
}: {
  listing: any;
  onBack: () => void;
  onContinue: (req: StayReq) => void;
  onSkip: () => void;
}) {
  const C = useFieldColors();
  const styles = useStyles();
  const today = startOfDay(new Date());
  // Default to a stay starting today; past days are already unselectable.
  const [checkIn, setCheckIn] = useState(today);
  const [checkOut, setCheckOut] = useState(addDays(today, 1));
  const [guests, setGuests] = useState(2);
  const [rooms, setRooms] = useState(1);
  const [prefs, setPrefs] = useState<string[]>([]);
  const [sheet, setSheet] = useState<"in" | "out" | null>(null);

  const nights = nightsBetween(checkIn, checkOut);

  const pickCheckIn = (d: Date) => {
    setCheckIn(d);
    if (startOfDay(checkOut).getTime() <= startOfDay(d).getTime()) setCheckOut(addDays(d, 1));
  };
  const togglePref = (p: string) => setPrefs((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));

  const submit = () => onContinue({ checkIn, checkOut, guests, rooms, prefs });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={C.navy} />

      {/* Header */}
      <View style={{ backgroundColor: C.ink, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 14 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <TouchableOpacity onPress={onBack}>
            <Text style={{ fontSize: 20, color: "#fff" }}>←</Text>
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 15, fontWeight: "700", color: "#fff" }}>Select your requirements</Text>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.6)" }} numberOfLines={1}>
              {listing?.title ?? "Stay"} · {[listing?.city, listing?.state].filter(Boolean).join(", ") || "India"}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16 }}>
        {/* Listing strip */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 14, padding: 10, marginBottom: 14 }}>
          <View style={{ width: 48, height: 48, borderRadius: 10, backgroundColor: "#1a3a5c", alignItems: "center", justifyContent: "center" }}>
            <Text style={{ fontSize: 24 }}>🏨</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: C.text }} numberOfLines={1}>{listing?.title ?? "Stay"}</Text>
            <Text style={{ fontSize: 10, color: C.muted }}>Tell us your stay details to check availability & pricing.</Text>
          </View>
        </View>

        {/* Dates */}
        <Text style={styles.section}>Your dates</Text>
        <View style={{ flexDirection: "row", gap: 10, marginBottom: 4 }}>
          {(["in", "out"] as const).map((which) => {
            const d = which === "in" ? checkIn : checkOut;
            return (
              <TouchableOpacity
                key={which}
                onPress={() => setSheet(which)}
                style={{ flex: 1, backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 12 }}
              >
                <Text style={{ fontSize: 10, color: C.muted, marginBottom: 3 }}>{which === "in" ? "CHECK-IN" : "CHECK-OUT"}</Text>
                <Text style={{ fontSize: 14, fontWeight: "700", color: C.navy }}>📅 {fmtNice(d)}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <View style={{ alignSelf: "center", backgroundColor: C.lilacBg, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 3, marginTop: 8, marginBottom: 16 }}>
          <Text style={{ fontSize: 11, fontWeight: "700", color: C.lilac }}>🌙 {nights} night{nights > 1 ? "s" : ""}</Text>
        </View>

        {/* Occupancy */}
        <Text style={styles.section}>Guests & rooms</Text>
        <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 14, paddingHorizontal: 14, marginBottom: 16 }}>
          <Stepper label="Guests" sub="Adults & children" value={guests} min={1} max={20} onChange={setGuests} />
          <View style={{ height: 1, backgroundColor: C.cream2 }} />
          <Stepper label="Rooms" sub="Number of rooms" value={rooms} min={1} max={10} onChange={setRooms} />
        </View>

        {/* Preferences */}
        <Text style={styles.section}>Preferences <Text style={{ color: C.muted, fontWeight: "400" }}>(optional)</Text></Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
          {PREF_OPTIONS.map((p) => {
            const on = prefs.includes(p);
            return (
              <TouchableOpacity
                key={p}
                onPress={() => togglePref(p)}
                style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 1.5, borderColor: on ? C.coral : C.border, backgroundColor: on ? C.coral : "#fff" }}
              >
                <Text style={{ fontSize: 11, fontWeight: on ? "700" : "500", color: on ? "#fff" : C.muted }}>{p}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ height: 90 }} />
      </ScrollView>

      {/* Sticky footer */}
      <View style={{ backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: C.border, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 12 }}>
        <Text style={{ fontSize: 11, color: C.muted, textAlign: "center", marginBottom: 8 }}>
          {nights} night{nights > 1 ? "s" : ""} · {guests} guest{guests > 1 ? "s" : ""} · {rooms} room{rooms > 1 ? "s" : ""}
        </Text>
        <TouchableOpacity onPress={submit} activeOpacity={0.9} style={{ height: 54, borderRadius: 30, backgroundColor: C.ink, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 6 }}>
          <Text style={{ fontSize: 15, fontWeight: "700", color: "#fff" }}>View stay details</Text>
          <Text style={{ fontSize: 15, fontWeight: "800", color: C.amber }}>→</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onSkip} style={{ alignItems: "center", paddingTop: 10 }}>
          <Text style={{ fontSize: 11, color: C.muted, fontWeight: "600" }}>Skip for now</Text>
        </TouchableOpacity>
      </View>

      <DateSheet
        visible={sheet === "in"}
        title="Select check-in date"
        min={today}
        initial={checkIn}
        onClose={() => setSheet(null)}
        onPick={pickCheckIn}
      />
      <DateSheet
        visible={sheet === "out"}
        title="Select check-out date"
        min={addDays(checkIn, 1)}
        initial={checkOut}
        onClose={() => setSheet(null)}
        onPick={setCheckOut}
      />
    </SafeAreaView>
  );
}

function useStyles() {
  const C = useFieldColors();
  return {
    section: { fontSize: 11, fontWeight: "700" as const, color: C.navy, textTransform: "uppercase" as const, letterSpacing: 0.6, marginBottom: 8 },
  };
}
