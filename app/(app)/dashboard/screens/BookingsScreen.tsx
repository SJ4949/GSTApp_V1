import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useGetBusinessBookingsQuery, useUpdateBusinessBookingStatusMutation } from "@/store/apiSlice";
import { C } from "../tokens";
import { useRouter } from "expo-router";

const DAYS_HEADER = ["M", "T", "W", "T", "F", "S", "S"];

type CalDay = { n: number | null; type?: "booked" | "pending" | "today" | "faded" };

const JULY: CalDay[] = [
  { n: 30, type: "faded" }, { n: 1 }, { n: 2 }, { n: 3, type: "today" }, { n: 4 }, { n: 5 }, { n: 6 },
  { n: 7 }, { n: 8 }, { n: 9 }, { n: 10 }, { n: 11 }, { n: 12 }, { n: 13 },
  { n: 14, type: "booked" }, { n: 15, type: "booked" }, { n: 16, type: "booked" }, { n: 17, type: "booked" }, { n: 18, type: "booked" }, { n: 19, type: "booked" }, { n: 20, type: "booked" },
  { n: 21 }, { n: 22, type: "pending" }, { n: 23 }, { n: 24 }, { n: 25 }, { n: 26 }, { n: 27 },
  { n: 28 }, { n: 29 }, { n: 30 }, { n: 31 }, { n: 1, type: "faded" }, { n: 2, type: "faded" }, { n: 3, type: "faded" },
];

const TABS = ["Pending (5)", "Confirmed", "Upcoming", "Past", "📅 Calendar"];

const LISTING_ICON: Record<string, string> = {
  hotel: "🏨", trek_guide: "🏕️", adventure_activity: "🪂",
  taxi_driver: "🚕", travel_agent: "✈️", gear_apparel: "🎒", ride_rental: "🏍️",
};

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}
function daysBetween(a: string, b: string) {
  return Math.max(1, Math.ceil((new Date(b).getTime() - new Date(a).getTime()) / 86400000));
}
function inits(name: string) {
  return name.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);
}

function mapBooking(b: any) {
  const icon = LISTING_ICON[b.listingType] ?? "✈️";
  const days = daysBetween(b.checkIn, b.checkOut);
  return {
    id: b.id,
    initials: inits(b.traveller?.name ?? "TU"),
    bg: C.greenBg,
    color: C.green,
    name: b.traveller?.name ?? "Traveller",
    service: `${icon} ${b.listingTitle}`,
    amount: `₹${b.totalAmount.toLocaleString("en-IN")}`,
    details: [
      { l: "Check-in",  v: fmtDate(b.checkIn) },
      { l: "Duration",  v: `${days} Day${days > 1 ? "s" : ""}` },
      { l: "Guests",    v: `${b.guests} pax` },
    ],
    status: b.status,
  };
}

function CalendarView() {
  return (
    <View>
      {/* Month nav */}
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, marginBottom: 6 }}>
        <Text style={{ fontSize: 13, fontWeight: "700", color: C.navy }}>July 2025</Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          {["‹", "›"].map((c) => (
            <TouchableOpacity key={c} style={{ width: 24, height: 24, backgroundColor: C.cream2, borderRadius: 12, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 11, color: C.navy }}>{c}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      {/* Day headers */}
      <View style={{ flexDirection: "row", paddingHorizontal: 16, marginBottom: 4 }}>
        {DAYS_HEADER.map((d, i) => (
          <Text key={i} style={{ flex: 1, fontSize: 9, fontWeight: "600", color: C.muted, textAlign: "center" }}>{d}</Text>
        ))}
      </View>
      {/* Day grid */}
      <View style={{ flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 16, gap: 2 }}>
        {JULY.map((day, i) => {
          let bg = "#fff";
          let textColor = C.text;
          let borderColor = C.border;
          let opacity = day.type === "faded" ? 0.3 : 1;
          if (day.type === "booked") { bg = C.navy; textColor = "#fff"; borderColor = C.navy; }
          if (day.type === "pending") { bg = C.amberMid; textColor = C.amberDark; borderColor = C.amber; }
          if (day.type === "today") { borderColor = C.amber; }
          return (
            <View key={i} style={{ width: `${100 / 7}%`, paddingVertical: 2 }}>
              <View style={{ minHeight: 34, borderRadius: 6, borderWidth: 1, borderColor, backgroundColor: bg, alignItems: "center", justifyContent: "center", opacity }}>
                <Text style={{ fontSize: 9, color: textColor, fontWeight: day.type === "today" ? "700" : "400" }}>{day.n}</Text>
                {day.type === "pending" && (
                  <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: C.amberDark, marginTop: 1 }} />
                )}
              </View>
            </View>
          );
        })}
      </View>
      {/* Legend */}
      <View style={{ flexDirection: "row", gap: 12, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 }}>
        {[{ color: C.navy, label: "Booked" }, { color: C.amberMid, label: "Pending" }].map((l) => (
          <View key={l.label} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: l.color }} />
            <Text style={{ fontSize: 9, color: C.muted }}>{l.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function BookingsScreen({ onBack }: { onBack?: () => void }) {
  const [activeTab, setActiveTab] = useState(0);
  const showCalendar = activeTab === 4;
  const router = useRouter();
  const { data: bookingsData } = useGetBusinessBookingsQuery();
  const [updateStatus] = useUpdateBusinessBookingStatusMutation();

  const allBookings: any[] = (bookingsData?.data?.items ?? []).map(mapBooking);
  const pendingCount = allBookings.filter((b: any) => b.status === "pending").length;

  const TABS_LIVE = [
    `Pending (${pendingCount})`, "Confirmed", "Upcoming", "Past", "📅 Calendar",
  ];

  const filteredBookings = allBookings.filter((b: any) => {
    if (activeTab === 0) return b.status === "pending";
    if (activeTab === 1) return b.status === "confirmed";
    if (activeTab === 2) return b.status === "confirmed" || b.status === "pending";
    if (activeTab === 3) return b.status === "completed" || b.status === "cancelled";
    return true;
  });

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={{ backgroundColor: C.navy, paddingHorizontal: 16, paddingTop: 48, paddingBottom: 14 }}>
        {onBack && (
          <TouchableOpacity onPress={onBack} style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(255,255,255,0.12)", alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 16, color: "#fff" }}>←</Text>
            </View>
            <Text style={{ fontSize: 14, fontWeight: "700", color: "#fff" }}>Bookings</Text>
          </TouchableOpacity>
        )}
        {!onBack && <Text style={{ fontSize: 17, fontWeight: "700", color: "#fff", marginBottom: 4 }}>Bookings</Text>}
      </View>

      {/* Revenue bar */}
      <TouchableOpacity style={{ margin: 12, backgroundColor: C.navy, borderRadius: 12, padding: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View>
            <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.5)" }}>Revenue this month</Text>
            <Text style={{ fontSize: 16, fontWeight: "700", color: C.amber }}>₹1,24,000</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.4)" }}>Pending</Text>
            <Text style={{ fontSize: 13, fontWeight: "600", color: "#fff" }}>₹38,200</Text>
          </View>
          <Text style={{ fontSize: 16, color: "rgba(255,255,255,0.5)", marginLeft: 10 }}>›</Text>
        </View>
      </TouchableOpacity>

      {/* Status strip */}
      <View style={{ flexDirection: "row", gap: 7, paddingHorizontal: 16, marginBottom: 8 }}>
        {[
          { val: "19", label: "Confirmed", bg: C.greenBg, color: C.green },
          { val: "5", label: "Pending", bg: C.amberLight, color: C.amber },
          { val: "2", label: "Cancelled", bg: C.redBg, color: C.red },
        ].map((s) => (
          <View key={s.label} style={{ flex: 1, backgroundColor: s.bg, borderRadius: 10, padding: 8, alignItems: "center" }}>
            <Text style={{ fontSize: 14, fontWeight: "600", color: s.color }}>{s.val}</Text>
            <Text style={{ fontSize: 8, textTransform: "uppercase", letterSpacing: 0.5, color: s.color, marginTop: 1 }}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Filter tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, paddingBottom: 8 }}>
        {TABS_LIVE.map((t, i) => (
          <TouchableOpacity key={t} onPress={() => setActiveTab(i)}
            style={{ paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1, borderColor: activeTab === i ? C.navy : C.border, backgroundColor: activeTab === i ? C.navy : "#fff" }}>
            <Text style={{ fontSize: 10, fontWeight: "500", color: activeTab === i ? "#fff" : C.muted }}>{t}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Calendar view */}
      {showCalendar && <CalendarView />}

      {/* Booking items */}
      {filteredBookings.map((b: any) => (
        <TouchableOpacity
          key={b.id}
          onPress={() => router.push("/(app)/biz/booking-detail" as any)}
          style={{ marginHorizontal: 16, marginBottom: 8, backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 14, overflow: "hidden" }}
        >
          {/* Top row */}
          <View style={{ flexDirection: "row", alignItems: "center", gap: 9, padding: 11, paddingBottom: 10 }}>
            <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: b.bg, alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 12, fontWeight: "600", color: b.color }}>{b.initials}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, fontWeight: "600", color: C.text }}>{b.name}</Text>
              <Text style={{ fontSize: 10, color: C.muted }}>{b.service}</Text>
            </View>
            <Text style={{ fontSize: 13, fontWeight: "600", color: C.amber }}>{b.amount}</Text>
          </View>
          {/* Details strip */}
          <View style={{ flexDirection: "row", borderTopWidth: 1, borderTopColor: C.border }}>
            {b.details.map((d, i) => (
              <View key={d.l} style={{ flex: 1, alignItems: "center", padding: 7, borderRightWidth: i < b.details.length - 1 ? 1 : 0, borderRightColor: C.border }}>
                <Text style={{ fontSize: 8, color: C.muted, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 2 }}>{d.l}</Text>
                <Text style={{ fontSize: 10, fontWeight: "500", color: C.text }}>{d.v}</Text>
              </View>
            ))}
          </View>
          {/* Actions */}
          {b.status === "pending" ? (
            <View style={{ flexDirection: "row", borderTopWidth: 1, borderTopColor: C.border }}>
              <TouchableOpacity style={{ flex: 1, padding: 9, alignItems: "center", borderRightWidth: 1, borderRightColor: C.border }}>
                <Text style={{ fontSize: 11, fontWeight: "600", color: C.green }}>✓ Confirm</Text>
              </TouchableOpacity>
              <TouchableOpacity style={{ flex: 1, padding: 9, alignItems: "center", borderRightWidth: 1, borderRightColor: C.border }}>
                <Text style={{ fontSize: 11, fontWeight: "600", color: C.red }}>✕ Reject</Text>
              </TouchableOpacity>
              <TouchableOpacity style={{ flex: 1, padding: 9, alignItems: "center" }}>
                <Text style={{ fontSize: 11, fontWeight: "600", color: C.navy }}>💬 Chat</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: C.greenBg, paddingHorizontal: 12, paddingVertical: 8, borderTopWidth: 1, borderTopColor: C.border }}>
              <Text style={{ fontSize: 10, fontWeight: "600", color: C.green }}>✓ Confirmed &amp; Paid</Text>
              <TouchableOpacity><Text style={{ fontSize: 10, color: C.muted }}>Details →</Text></TouchableOpacity>
            </View>
          )}
        </TouchableOpacity>
      ))}
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}
