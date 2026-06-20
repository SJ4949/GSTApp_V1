import React, { useState } from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { C } from "../tokens";

const DAYS_HEADER = ["M", "T", "W", "T", "F", "S", "S"];
type DayType = "booked" | "blocked" | "selected" | "today" | "faded" | "normal";
type CalDay = { n: number; type: DayType };

const DAYS: CalDay[] = [
  { n: 30, type: "faded" }, { n: 1, type: "normal" }, { n: 2, type: "normal" }, { n: 3, type: "today" }, { n: 4, type: "normal" }, { n: 5, type: "normal" }, { n: 6, type: "normal" },
  { n: 7, type: "booked" }, { n: 8, type: "booked" }, { n: 9, type: "booked" }, { n: 10, type: "booked" }, { n: 11, type: "booked" }, { n: 12, type: "booked" }, { n: 13, type: "booked" },
  { n: 14, type: "selected" }, { n: 15, type: "selected" }, { n: 16, type: "normal" }, { n: 17, type: "normal" }, { n: 18, type: "blocked" }, { n: 19, type: "blocked" }, { n: 20, type: "blocked" },
  { n: 21, type: "normal" }, { n: 22, type: "normal" }, { n: 23, type: "normal" }, { n: 24, type: "normal" }, { n: 25, type: "booked" }, { n: 26, type: "booked" }, { n: 27, type: "booked" },
  { n: 28, type: "normal" }, { n: 29, type: "normal" }, { n: 30, type: "normal" }, { n: 31, type: "normal" }, { n: 1, type: "faded" }, { n: 2, type: "faded" }, { n: 3, type: "faded" },
];

export default function AvailabilityScreen({ onBack }: { onBack: () => void }) {
  const [price, setPrice] = useState("5,800");
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false}>
      <View style={{ backgroundColor: C.navy, paddingHorizontal: 16, paddingTop: 48, paddingBottom: 14 }}>
        <TouchableOpacity onPress={onBack} style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(255,255,255,0.12)", alignItems: "center", justifyContent: "center" }}>
            <Text style={{ fontSize: 16, color: "#fff" }}>←</Text>
          </View>
          <View>
            <Text style={{ fontSize: 18, fontWeight: "700", color: "#fff" }}>Availability Calendar</Text>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>Grand Pavilion Hotel · Deluxe Room</Text>
          </View>
        </TouchableOpacity>
      </View>
      <View style={{ flexDirection: "row", gap: 7, padding: 12 }}>
        {[{ val: "14", label: "Booked days", color: C.navy }, { val: "5", label: "Blocked days", color: C.red }, { val: "₹63k", label: "Projected", color: C.green }].map((s) => (
          <View key={s.label} style={{ flex: 1, backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 8, alignItems: "center" }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: s.color }}>{s.val}</Text>
            <Text style={{ fontSize: 8, color: C.muted, textTransform: "uppercase", letterSpacing: 0.5, marginTop: 1 }}>{s.label}</Text>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingBottom: 6 }}>
        <Text style={{ fontSize: 14, fontWeight: "700", color: C.navy }}>July 2025</Text>
        <View style={{ flexDirection: "row", gap: 10 }}>
          {["‹", "›"].map((c) => (
            <TouchableOpacity key={c} style={{ width: 26, height: 26, backgroundColor: C.cream2, borderRadius: 13, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 12, color: C.navy }}>{c}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <View style={{ flexDirection: "row", gap: 10, paddingHorizontal: 16, paddingBottom: 8, flexWrap: "wrap" }}>
        {[{ color: "#fff", border: C.border, label: "Available" }, { color: C.navy, border: C.navy, label: "Booked" }, { color: C.cream2, border: C.border, label: "Blocked" }, { color: C.amber, border: C.amber, label: "Selected" }].map((l) => (
          <View key={l.label} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: l.color, borderWidth: 1, borderColor: l.border }} />
            <Text style={{ fontSize: 9, color: C.muted }}>{l.label}</Text>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: "row", paddingHorizontal: 16, marginBottom: 4 }}>
        {DAYS_HEADER.map((d, i) => (
          <Text key={i} style={{ flex: 1, fontSize: 9, fontWeight: "600", color: C.muted, textAlign: "center" }}>{d}</Text>
        ))}
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 16, gap: 2, marginBottom: 10 }}>
        {DAYS.map((day, i) => {
          let bg = "#fff", textColor = C.text, borderColor = C.border;
          const opacity = day.type === "faded" ? 0.3 : 1;
          if (day.type === "booked") { bg = C.navy; textColor = "#fff"; borderColor = C.navy; }
          if (day.type === "blocked") { bg = C.cream2; textColor = C.muted; }
          if (day.type === "selected") { bg = C.amber; textColor = "#fff"; borderColor = C.amber; }
          if (day.type === "today") { borderColor = C.amber; }
          return (
            <View key={i} style={{ width: `${100 / 7}%`, paddingVertical: 2 }}>
              <TouchableOpacity style={{ minHeight: 34, borderRadius: 6, borderWidth: 1, borderColor, backgroundColor: bg, alignItems: "center", justifyContent: "center", opacity }}>
                <Text style={{ fontSize: 9, color: textColor, fontWeight: day.type === "today" || day.type === "selected" ? "700" : "400" }}>{day.n}</Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
      <View style={{ marginHorizontal: 16, marginBottom: 10, backgroundColor: C.navy, borderRadius: 14, padding: 12 }}>
        <Text style={{ fontSize: 11, fontWeight: "600", color: "rgba(255,255,255,0.7)", marginBottom: 6 }}>Set price for selected dates</Text>
        <Text style={{ fontSize: 13, fontWeight: "600", color: C.amber, marginBottom: 10 }}>Jul 14 – Jul 15 (2 nights)</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text style={{ color: "rgba(255,255,255,0.6)", fontSize: 14 }}>₹</Text>
          <TextInput value={price} onChangeText={setPrice} keyboardType="numeric"
            style={{ flex: 1, backgroundColor: "rgba(255,255,255,0.1)", borderWidth: 1, borderColor: "rgba(255,255,255,0.2)", borderRadius: 8, padding: 8, fontSize: 13, color: "#fff", fontWeight: "600" }} />
          <TouchableOpacity style={{ backgroundColor: C.amber, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 }}>
            <Text style={{ fontSize: 11, fontWeight: "600", color: "#fff" }}>Apply</Text>
          </TouchableOpacity>
        </View>
        <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.4)", marginTop: 6 }}>Base rate: ₹4,500/night · Seasonal override applied</Text>
      </View>
      <View style={{ flexDirection: "row", gap: 8, paddingHorizontal: 16, paddingBottom: 24 }}>
        <TouchableOpacity style={{ flex: 1, backgroundColor: C.cream2, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 9, alignItems: "center" }}>
          <Text style={{ fontSize: 11, fontWeight: "500", color: C.muted }}>Block selected</Text>
        </TouchableOpacity>
        <TouchableOpacity style={{ flex: 1, backgroundColor: C.navy, borderRadius: 10, padding: 9, alignItems: "center" }}>
          <Text style={{ fontSize: 11, fontWeight: "600", color: "#fff" }}>Save changes</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
