// Step 9: Availability Calendar
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useRRForm } from "../form/RideRentalFormik";
import { StepColors, useStepColors } from "@/theme/stepColors";

// Generate a simple calendar for the current month
const DAYS = ["S","M","T","W","T","F","S"];
const TODAY = new Date();
const YEAR  = TODAY.getFullYear();
const MONTH = TODAY.getMonth();
const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];

function buildCalendar(year: number, month: number) {
  const first = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = Array(first).fill(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

const BOOKED_DAYS = new Set([5, 6, 7]);

function Toggle({ value, onToggle }: { value: boolean; onToggle: () => void }) {
  const C = useStepColors();
  return (
    <TouchableOpacity onPress={onToggle} style={{ width: 38, height: 22, borderRadius: 11, backgroundColor: value ? C.forestMid : C.border, position: "relative" }}>
      <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: C.surface, position: "absolute", top: 2, left: value ? 18 : 2 }} />
    </TouchableOpacity>
  );
}

export default function StepAvailabilityCalendar() {
  const C = useStepColors();
  const { values, setField } = useRRForm();
  const [calMonth, setCalMonth] = useState(MONTH);
  const [calYear,  setCalYear]  = useState(YEAR);
  const cells = buildCalendar(calYear, calMonth);

  function toggleDate(d: number) {
    const key = `${calYear}-${calMonth + 1}-${d}`;
    const next = values.blockedDates.includes(key)
      ? values.blockedDates.filter((x) => x !== key)
      : [...values.blockedDates, key];
    setField("blockedDates", next);
  }

  function prevMonth() {
    if (calMonth === 0) { setCalMonth(11); setCalYear((y) => y - 1); }
    else setCalMonth((m) => m - 1);
  }
  function nextMonth() {
    if (calMonth === 11) { setCalMonth(0); setCalYear((y) => y + 1); }
    else setCalMonth((m) => m + 1);
  }

  const RULES = [
    { label: "Minimum rental duration", field: "minDuration",       val: values.minDuration },
    { label: "Maximum rental duration", field: "maxDuration",       val: values.maxDuration },
    { label: "Min advance booking notice",field: "minAdvanceNotice", val: values.minAdvanceNotice },
    { label: "Max advance booking window",field: "maxAdvanceWindow", val: values.maxAdvanceWindow },
  ];

  const PREFS = [
    { field: "manualApproval",  title: "Manual booking approval",     sub: "You confirm each rental request" },
    { field: "instantBooking",  title: "Instant booking (auto-confirm)", sub: "Bookings confirmed without your review" },
    { field: "sameDayBooking",  title: "Same-day booking allowed",    sub: "Renters can book for today" },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
      {/* Legend */}
      <View style={{ backgroundColor: C.greenBg, borderLeftWidth: 3, borderLeftColor: C.green, borderRadius: 6, padding: 9, marginBottom: 12 }}>
        <Text style={{ fontSize: 10, color: "#145A3A" }}>🟠 Orange = available · 🟢 Green = booked · ⬜ Grey = blocked</Text>
      </View>

      {/* Month navigation */}
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <Text style={{ fontSize: 13, fontWeight: "600", color: C.text }}>{MONTH_NAMES[calMonth]} {calYear}</Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <TouchableOpacity onPress={prevMonth} style={{ paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface }}><Text>◀</Text></TouchableOpacity>
          <TouchableOpacity onPress={nextMonth} style={{ paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface }}><Text>▶</Text></TouchableOpacity>
        </View>
      </View>

      {/* Day headers */}
      <View style={{ flexDirection: "row", marginBottom: 4 }}>
        {DAYS.map((d, i) => (
          <Text key={i} style={{ flex: 1, textAlign: "center", fontSize: 9, fontWeight: "600", color: C.muted }}>{d}</Text>
        ))}
      </View>

      {/* Calendar grid */}
      <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: 10 }}>
        {cells.map((day, i) => {
          if (!day) return <View key={i} style={{ width: "14.28%", aspectRatio: 1 }} />;
          const key = `${calYear}-${calMonth + 1}-${day}`;
          const isBlocked = values.blockedDates.includes(key);
          const isBooked  = BOOKED_DAYS.has(day);
          return (
            <TouchableOpacity key={i} onPress={() => !isBooked && toggleDate(day)}
              style={{ width: "14.28%", padding: 2 }}>
              <View style={{ borderRadius: 8, borderWidth: 1.5, borderColor: isBooked ? C.green : isBlocked ? C.border : C.forestMid, backgroundColor: isBooked ? C.greenBg : isBlocked ? "#EDE8DF" : C.forestLight, alignItems: "center", paddingVertical: 5 }}>
                <Text style={{ fontSize: 8, color: C.muted, textTransform: "uppercase" }}>{DAYS[(new Date(calYear, calMonth, day).getDay())]}</Text>
                <Text style={{ fontSize: 11, fontWeight: "600", color: isBooked ? C.green : isBlocked ? "#B0AA9E" : C.forestMid }}>{day}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
      <Text style={{ fontSize: 10, color: C.muted, textAlign: "center", marginBottom: 14 }}>Tap a date to toggle available / blocked · Tap booked dates to see booking details</Text>

      {/* Booking rules */}
      <Text style={secDiv(C)}>Booking settings</Text>
      {RULES.map((r) => (
        <View key={r.field} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 11, marginBottom: 8 }}>
          <Text style={{ fontSize: 11, color: C.text }}>{r.label}</Text>
          <Text style={{ fontSize: 11, fontWeight: "600", color: C.text }}>{r.val} ›</Text>
        </View>
      ))}

      {/* Booking preferences */}
      <Text style={secDiv(C)}>Booking preferences</Text>
      {PREFS.map((row) => (
        <View key={row.field} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 11, marginBottom: 8 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>{row.title}</Text>
            <Text style={{ fontSize: 10, color: C.muted }}>{row.sub}</Text>
          </View>
          <Toggle value={(values as any)[row.field]} onToggle={() => setField(row.field, !(values as any)[row.field])} />
        </View>
      ))}
    </ScrollView>
  );
}

const secDiv = (C: StepColors) => ({ fontSize: 10, fontWeight: "600" as const, letterSpacing: 0.7, textTransform: "uppercase" as const, color: C.muted, marginBottom: 8, marginTop: 4, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border });
