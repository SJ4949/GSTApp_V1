import { GlassCard } from "@/components/ui/GlassCard";
import { GradientHeader } from "@/components/ui/GradientHeader";
import { Icon } from "@/components/ui/Icon";
import { NeonButton } from "@/components/ui/NeonButton";
import { Reveal } from "@/components/ui/Reveal";
import { Skeleton } from "@/components/ui/Skeleton";
import { font, headerGradient, motion, radius, space, useTheme } from "@/theme";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  useBulkSetAvailabilityMutation,
  useDeleteAvailabilitySlotMutation,
  useGetAvailabilityQuery,
} from "../../../../store/apiSlice";

const DAYS_HEADER = ["M", "T", "W", "T", "F", "S", "S"];

type SlotStatus = "available" | "blocked" | "booked" | "selected";

interface DayInfo {
  day: number;
  date: string; // "YYYY-MM-DD"
  status: SlotStatus;
  priceOverride?: number | null;
  faded: boolean;
  isToday: boolean;
}

function buildCalendar(year: number, month: number, slots: any[]): DayInfo[] {
  const slotMap: Record<string, any> = {};
  for (const s of slots) { slotMap[s.date] = s; }

  const today = new Date();
  const todayStr = toDateStr(today.getFullYear(), today.getMonth() + 1, today.getDate());

  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);

  // Monday = 0 (adjust from Sunday-based JS)
  let startDow = firstDay.getDay() - 1;
  if (startDow < 0) startDow = 6;

  const days: DayInfo[] = [];

  // Faded days from prev month
  const prevMonthLast = new Date(year, month - 1, 0);
  for (let i = startDow - 1; i >= 0; i--) {
    const d = prevMonthLast.getDate() - i;
    const [py, pm] = month === 1 ? [year - 1, 12] : [year, month - 1];
    const date = toDateStr(py, pm, d);
    days.push({ day: d, date, status: slotMap[date]?.status ?? "available", priceOverride: slotMap[date]?.priceOverride, faded: true, isToday: false });
  }

  // Current month days
  for (let d = 1; d <= lastDay.getDate(); d++) {
    const date = toDateStr(year, month, d);
    const slot = slotMap[date];
    days.push({
      day: d, date,
      status: slot?.status ?? "available",
      priceOverride: slot?.priceOverride,
      faded: false,
      isToday: date === todayStr,
    });
  }

  // Faded days from next month to complete the grid
  const endDow = lastDay.getDay(); // 0=Sun
  const remaining = endDow === 0 ? 0 : 7 - endDow;
  const [ny, nm] = month === 12 ? [year + 1, 1] : [year, month + 1];
  for (let d = 1; d <= remaining; d++) {
    const date = toDateStr(ny, nm, d);
    days.push({ day: d, date, status: slotMap[date]?.status ?? "available", priceOverride: slotMap[date]?.priceOverride, faded: true, isToday: false });
  }

  return days;
}

function toDateStr(y: number, m: number, d: number): string {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function monthLabel(year: number, month: number): string {
  return new Date(year, month - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

export default function AvailabilityScreen({
  onBack,
  listingId,
  listingTitle,
}: {
  onBack: () => void;
  listingId?: string;
  listingTitle?: string;
}) {
  const { t } = useTheme();
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [priceInput, setPriceInput] = useState("");
  const [saving, setSaving] = useState(false);

  const effectiveListingId = listingId ?? "";
  const monthStr = toDateStr(year, month, 1).substring(0, 7); // "YYYY-MM"

  const { data, isLoading, refetch } = useGetAvailabilityQuery(
    { listingId: effectiveListingId, month: monthStr },
    { skip: !effectiveListingId }
  );
  const [bulkSet] = useBulkSetAvailabilityMutation();
  const [deleteSlot] = useDeleteAvailabilitySlotMutation();

  const slots: any[] = data?.data ?? [];
  const days = useMemo(() => buildCalendar(year, month, slots), [year, month, slots]);

  const prevMonth = () => {
    if (month === 1) { setYear(y => y - 1); setMonth(12); } else setMonth(m => m - 1);
    setSelected(new Set());
  };
  const nextMonth = () => {
    if (month === 12) { setYear(y => y + 1); setMonth(1); } else setMonth(m => m + 1);
    setSelected(new Set());
  };

  const toggleDay = (day: DayInfo) => {
    if (day.faded || day.status === "booked") return;
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(day.date)) next.delete(day.date);
      else next.add(day.date);
      return next;
    });
  };

  const bookedCount = days.filter(d => !d.faded && d.status === "booked").length;
  const blockedCount = days.filter(d => !d.faded && d.status === "blocked").length;

  const handleBlock = async () => {
    if (selected.size === 0) { Alert.alert("No dates selected", "Tap dates on the calendar to select them first."); return; }
    if (!effectiveListingId) { Alert.alert("No listing", "Open this screen from a specific listing."); return; }
    setSaving(true);
    try {
      await bulkSet({
        listingId: effectiveListingId,
        slots: Array.from(selected).map(date => ({ date, status: "blocked" })),
      }).unwrap();
      setSelected(new Set());
      refetch();
    } catch (e: any) {
      Alert.alert("Error", e?.data?.error ?? "Failed to update availability.");
    } finally { setSaving(false); }
  };

  const handleSavePrice = async () => {
    if (selected.size === 0) { Alert.alert("No dates selected", "Tap dates on the calendar first."); return; }
    if (!effectiveListingId) return;
    const price = parseFloat(priceInput.replace(/,/g, ""));
    if (isNaN(price) || price <= 0) { Alert.alert("Invalid price", "Enter a valid price in ₹."); return; }
    setSaving(true);
    try {
      await bulkSet({
        listingId: effectiveListingId,
        slots: Array.from(selected).map(date => ({ date, status: "available", priceOverride: price })),
      }).unwrap();
      setSelected(new Set());
      setPriceInput("");
      refetch();
    } catch (e: any) {
      Alert.alert("Error", e?.data?.error ?? "Failed to save price override.");
    } finally { setSaving(false); }
  };

  if (!effectiveListingId) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: t.ground }}>
        <View
          style={{
            width: 56, height: 56, borderRadius: radius.pill,
            backgroundColor: t.accentDim,
            alignItems: "center", justifyContent: "center", marginBottom: 12,
          }}
        >
          <Icon name="calendar" size={26} color={t.accent} />
        </View>
        <Text
          style={{
            fontSize: 13, fontFamily: font.bodyMedium, color: t.muted,
            textAlign: "center", paddingHorizontal: 32,
          }}
        >
          Open this screen from a specific listing to manage its availability.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.ground }} showsVerticalScrollIndicator={false}>
      {/* ── Header ── */}
      <GradientHeader safeTop={false}>
        <TouchableOpacity onPress={onBack} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View
            style={{
              width: 30, height: 30, borderRadius: 15,
              backgroundColor: "rgba(151,178,255,0.14)",
              alignItems: "center", justifyContent: "center",
            }}
          >
            <Icon name="back" size={15} color={headerGradient.text} />
          </View>
          <View>
            <Text style={{ fontSize: 18, fontFamily: font.display, color: headerGradient.text }}>
              Availability Calendar
            </Text>
            {listingTitle ? (
              <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: headerGradient.subText }}>
                {listingTitle}
              </Text>
            ) : null}
          </View>
        </TouchableOpacity>
      </GradientHeader>

      {/* ── Stats ── */}
      <Reveal>
        <View style={{ flexDirection: "row", gap: 7, padding: 12 }}>
          {[
            { val: String(bookedCount), label: "Booked days", color: t.accent },
            { val: String(blockedCount), label: "Blocked days", color: t.bad },
            { val: String(selected.size), label: "Selected", color: t.warm },
          ].map((s) => (
            <GlassCard key={s.label} padded={false} style={{ flex: 1, padding: 8, alignItems: "center" }}>
              <Text
                style={{
                  fontSize: 13, fontFamily: font.display, color: s.color,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {s.val}
              </Text>
              <Text
                style={{
                  fontSize: 8, fontFamily: font.bodySemi, color: t.faint,
                  textTransform: "uppercase", letterSpacing: 0.5, marginTop: 1,
                }}
              >
                {s.label}
              </Text>
            </GlassCard>
          ))}
        </View>
      </Reveal>

      {/* ── Month navigation ── */}
      <Reveal delay={motion.stagger * 0.5}>
        <View
          style={{
            flexDirection: "row", alignItems: "center", justifyContent: "space-between",
            paddingHorizontal: space.lg, paddingBottom: 6,
          }}
        >
          <Text style={{ fontSize: 14, fontFamily: font.displaySemi, color: t.text }}>
            {monthLabel(year, month)}
          </Text>
          <View style={{ flexDirection: "row", gap: 10 }}>
            {([["‹", prevMonth], ["›", nextMonth]] as const).map(([c, fn]) => (
              <TouchableOpacity
                key={c}
                onPress={fn}
                style={{
                  width: 26, height: 26, backgroundColor: t.glass, borderWidth: 1,
                  borderColor: t.lineSoft, borderRadius: 13,
                  alignItems: "center", justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 12, color: t.text }}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Legend */}
        <View
          style={{
            flexDirection: "row", gap: 10, paddingHorizontal: space.lg,
            paddingBottom: 8, flexWrap: "wrap",
          }}
        >
          {[
            { color: t.surface, border: t.line, label: "Available" },
            { color: t.accent, border: t.accent, label: "Booked" },
            { color: t.glass, border: t.line, label: "Blocked" },
            { color: t.warm, border: t.warm, label: "Selected" },
          ].map((l) => (
            <View key={l.label} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <View
                style={{
                  width: 8, height: 8, borderRadius: 2,
                  backgroundColor: l.color, borderWidth: 1, borderColor: l.border,
                }}
              />
              <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.muted }}>{l.label}</Text>
            </View>
          ))}
        </View>

        {/* Day-of-week header */}
        <View style={{ flexDirection: "row", paddingHorizontal: space.lg, marginBottom: 4 }}>
          {DAYS_HEADER.map((d, i) => (
            <Text
              key={i}
              style={{
                flex: 1, fontSize: 9, fontFamily: font.bodyBold,
                color: t.faint, textAlign: "center",
              }}
            >
              {d}
            </Text>
          ))}
        </View>

        {/* ── Calendar grid ── */}
        {isLoading ? (
          <View style={{ paddingHorizontal: space.lg, marginBottom: 10 }}>
            <Skeleton height={180} radius={radius.md} />
          </View>
        ) : (
          <View
            style={{
              flexDirection: "row", flexWrap: "wrap",
              paddingHorizontal: space.lg, gap: 2, marginBottom: 10,
            }}
          >
            {days.map((day, i) => {
              const isSelected = selected.has(day.date);
              let bg: string = t.surface, textColor: string = t.text, borderColor: string = t.line;
              if (day.status === "booked") { bg = t.accent; textColor = t.onAccent; borderColor = t.accent; }
              else if (day.status === "blocked") { bg = t.glass; textColor = t.muted; }
              if (isSelected) { bg = t.warm; textColor = "#0A0F1D"; borderColor = t.warm; }
              if (day.isToday && !isSelected) { borderColor = t.accent; }
              const opacity = day.faded ? 0.35 : 1;

              return (
                <View key={i} style={{ width: `${100 / 7}%`, paddingVertical: 2 }}>
                  <TouchableOpacity
                    onPress={() => toggleDay(day)}
                    disabled={day.faded || day.status === "booked"}
                    style={{
                      minHeight: 34, borderRadius: 6, borderWidth: 1, borderColor,
                      backgroundColor: bg, alignItems: "center", justifyContent: "center", opacity,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 9, color: textColor,
                        fontFamily: (day.isToday || isSelected) ? font.bodyBold : font.bodyMedium,
                      }}
                    >
                      {day.day}
                    </Text>
                    {day.priceOverride != null && !isSelected && (
                      <Text
                        style={{
                          fontSize: 6,
                          color: day.status === "booked" ? "rgba(255,255,255,0.75)" : t.muted,
                        }}
                      >
                        ₹{Math.round(day.priceOverride / 1000)}k
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}
      </Reveal>

      {/* ── Price override panel — slate-dark, like the header ── */}
      {selected.size > 0 && (
        <Reveal>
          <View
            style={{
              marginHorizontal: space.lg, marginBottom: 10,
              backgroundColor: "#121A2E",
              borderWidth: 1, borderColor: "rgba(151,178,255,0.14)",
              borderRadius: radius.lg, padding: 12,
            }}
          >
            <Text style={{ fontSize: 11, fontFamily: font.bodySemi, color: "#8EA0BE", marginBottom: 6 }}>
              Set price override for {selected.size} selected date{selected.size > 1 ? "s" : ""}
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text style={{ color: "#8EA0BE", fontSize: 14 }}>₹</Text>
              <TextInput
                value={priceInput}
                onChangeText={setPriceInput}
                keyboardType="numeric"
                placeholder="Price per night"
                placeholderTextColor="rgba(233,238,249,0.35)"
                style={{
                  flex: 1, backgroundColor: "rgba(151,178,255,0.1)", borderWidth: 1,
                  borderColor: "rgba(151,178,255,0.2)", borderRadius: radius.sm, padding: 8,
                  fontSize: 13, color: "#fff", fontFamily: font.bodySemi,
                }}
              />
              {saving ? (
                <View style={{ paddingHorizontal: 14 }}>
                  <ActivityIndicator size="small" color="#4FD9E8" />
                </View>
              ) : (
                <NeonButton title="Apply" tone="blue" onPress={handleSavePrice} />
              )}
            </View>
          </View>
        </Reveal>
      )}

      {/* ── Action buttons ── */}
      <View style={{ flexDirection: "row", gap: 8, paddingHorizontal: space.lg, paddingBottom: 24 }}>
        <TouchableOpacity
          onPress={handleBlock}
          disabled={saving || selected.size === 0}
          style={{
            flex: 1, backgroundColor: t.glass, borderWidth: 1.5, borderColor: t.line,
            borderRadius: radius.md, padding: 10, alignItems: "center", justifyContent: "center",
            opacity: selected.size === 0 ? 0.5 : 1,
          }}
        >
          {saving ? (
            <ActivityIndicator size="small" color={t.muted} />
          ) : (
            <Text style={{ fontSize: 11, fontFamily: font.bodySemi, color: t.muted }}>
              Block selected
            </Text>
          )}
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <NeonButton
            title="Clear selection"
            tone="blue"
            disabled={selected.size === 0}
            onPress={() => setSelected(new Set())}
          />
        </View>
      </View>
    </ScrollView>
  );
}
