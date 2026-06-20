import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { C } from "../tokens";

const REVIEWS = [
  { initials: "SK", bg: C.redBg, color: C.red, name: "Suresh K.", date: "Jun 28, 2025", stars: "★★☆☆☆", text: "Room was not clean on arrival. AC was broken and staff took 2 hours to fix. Disappointing for the price.", negative: true, replied: false },
  { initials: "AM", bg: C.greenBg, color: C.green, name: "Arjun M.", date: "Jun 24, 2025", stars: "★★★★★", text: 'Amazing stay! Beautiful views, super clean rooms, and the staff was incredibly helpful. Will definitely return.', negative: false, replied: true, reply: "Thank you so much Arjun! We're thrilled you enjoyed your stay. See you next time! 🙏", replyDate: "Jun 25" },
  { initials: "PK", bg: C.blueBg, color: C.blue, name: "Priya K.", date: "Jun 20, 2025", stars: "★★★★★", text: "Trek was perfectly guided. The team made sure beginners felt safe and comfortable throughout. Highly recommended!", negative: false, replied: false },
];

const FILTER_TABS = ["All (47)", "⚠ Needs Reply (3)", "5★", "1–2★", "Flagged"];

export default function ReviewsScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: C.cream }}>
      {/* Header */}
      <View style={{ backgroundColor: C.navy, paddingTop: 48, paddingHorizontal: 20, paddingBottom: 18 }}>
        <Text style={{ fontSize: 18, fontWeight: "700", color: "#fff", marginBottom: 2 }}>Reviews & Ratings</Text>
        <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>All listings · 47 total reviews</Text>
      </View>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {/* Rating summary */}
        <View style={{ marginHorizontal: 16, marginTop: 12, marginBottom: 10, backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 14, padding: 13 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 12 }}>
            <View>
              <Text style={{ fontSize: 36, fontWeight: "700", color: C.navy }}>4.7</Text>
              <Text style={{ fontSize: 14, color: "#F4B942", letterSpacing: 2 }}>★★★★★</Text>
              <Text style={{ fontSize: 10, color: C.muted }}>47 reviews</Text>
            </View>
            <View style={{ flex: 1 }}>
              {[{ stars: "5★", w: "75%", count: "35" }, { stars: "4★", w: "17%", count: "8", color: "#C47E2A" }, { stars: "3★", w: "4%", count: "2", color: C.muted }, { stars: "2★", w: "2%", count: "1", color: C.red }, { stars: "1★", w: "2%", count: "1", color: C.red }].map((r) => (
                <View key={r.stars} style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 }}>
                  <Text style={{ fontSize: 9, color: C.muted, width: 22 }}>{r.stars}</Text>
                  <View style={{ flex: 1, backgroundColor: C.border, borderRadius: 20, height: 4 }}>
                    <View style={{ width: r.w, height: "100%", borderRadius: 20, backgroundColor: r.color ?? C.amber }} />
                  </View>
                  <Text style={{ fontSize: 9, color: C.muted, width: 16, textAlign: "right" }}>{r.count}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Response rate */}
        <View style={{ marginHorizontal: 16, marginBottom: 10, backgroundColor: C.navy, borderRadius: 12, padding: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View>
            <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.6)" }}>Response Rate</Text>
            <Text style={{ fontSize: 16, fontWeight: "700", color: C.amber }}>89%</Text>
          </View>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)", textAlign: "right" }}>3 reviews{"\n"}need reply</Text>
        </View>

        {/* Filter tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, gap: 6, paddingBottom: 8 }}>
          {FILTER_TABS.map((t, i) => (
            <TouchableOpacity key={t} style={{ paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1, borderColor: i === 1 ? C.red : i === 0 ? C.navy : C.border, backgroundColor: i === 1 ? C.redBg : i === 0 ? C.navy : "#fff" }}>
              <Text style={{ fontSize: 10, fontWeight: "500", color: i === 1 ? C.red : i === 0 ? "#fff" : C.muted }}>{t}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Review items */}
        {REVIEWS.map((r, i) => (
          <View key={i} style={{ marginHorizontal: 16, marginBottom: 8, backgroundColor: r.negative ? C.redBg : "#fff", borderWidth: 1.5, borderColor: r.negative ? C.red : C.border, borderRadius: 12, padding: 12, borderLeftWidth: r.negative ? 3 : 1.5, borderLeftColor: r.negative ? C.red : C.border }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: r.bg, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ fontSize: 11, fontWeight: "600", color: r.color }}>{r.initials}</Text>
              </View>
              <View>
                <Text style={{ fontSize: 11, fontWeight: "600", color: C.text }}>{r.name}</Text>
                <Text style={{ fontSize: 9, color: C.muted }}>{r.date}</Text>
              </View>
              <Text style={{ fontSize: 11, color: "#F4B942", marginLeft: "auto" }}>{r.stars}</Text>
            </View>
            <Text style={{ fontSize: 10, color: C.muted, lineHeight: 15, marginBottom: 6 }}>{r.text}</Text>
            {r.replied && (
              <View style={{ backgroundColor: C.cream, borderRadius: 8, padding: 8, marginTop: 6 }}>
                <Text style={{ fontSize: 9, fontWeight: "600", color: C.navy, marginBottom: 3 }}>Business Response · {r.replyDate}</Text>
                <Text style={{ fontSize: 10, color: C.muted, lineHeight: 14 }}>{r.reply}</Text>
              </View>
            )}
            <View style={{ flexDirection: "row", marginTop: 6, gap: 8 }}>
              <TouchableOpacity><Text style={{ fontSize: 10, color: C.amber, fontWeight: "500" }}>{r.replied ? "Edit reply" : "Reply →"}</Text></TouchableOpacity>
              {!r.replied && <TouchableOpacity style={{ marginLeft: "auto" }}><Text style={{ fontSize: 10, color: C.red, fontWeight: "500" }}>🚩 Flag</Text></TouchableOpacity>}
            </View>
          </View>
        ))}
        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}
