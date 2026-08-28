import { GlassCard } from "@/components/ui/GlassCard";
import { GradientHeader } from "@/components/ui/GradientHeader";
import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import {
  useGetBusinessAnalyticsQuery,
  useGetBusinessBookingsQuery,
  useUpdateBusinessBookingStatusMutation,
} from "@/store/apiSlice";
import { font, headerGradient, motion, Palette, radius, space, useTheme } from "@/theme";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";

const DAYS_HEADER = ["M", "T", "W", "T", "F", "S", "S"];

type CalDay = { n: number | null; type?: "booked" | "pending" | "today" | "faded" };

function getMonthDays(date: Date, bookings: any[]): CalDay[] {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const startOffset = (firstDay + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();
  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
  const grid: CalDay[] = [];

  for (let i = 0; i < startOffset; i++) {
    grid.push({ n: daysInPrevMonth - startOffset + 1 + i, type: "faded" });
  }

  for (let i = 1; i <= daysInMonth; i++) {
    const currentDate = new Date(year, month, i);
    currentDate.setHours(0, 0, 0, 0);
    const time = currentDate.getTime();
    let type: CalDay["type"] = undefined;
    if (isCurrentMonth && i === today.getDate()) type = "today";

    let isBooked = false;
    let isPending = false;
    for (const b of bookings) {
      const ci = new Date(b.checkIn).getTime();
      const co = new Date(b.checkOut).getTime();
      if (time >= ci && time <= co) {
        if (b.status === "confirmed") isBooked = true;
        if (b.status === "pending") isPending = true;
      }
    }
    if (isBooked) type = "booked";
    else if (isPending) type = "pending";
    grid.push({ n: i, type });
  }

  const remaining = 35 - grid.length;
  const fill = grid.length > 35 ? 42 - grid.length : remaining;
  for (let i = 1; i <= fill; i++) {
    grid.push({ n: i, type: "faded" });
  }
  return grid;
}

const LISTING_TYPE_ICON: Record<string, IconName> = {
  hotel: "hotel", trek_guide: "trek_guide", adventure_activity: "adventure_activity",
  taxi_driver: "taxi_driver", travel_agent: "travel_agent", gear_apparel: "gear_apparel", ride_rental: "ride_rental",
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
  const days = daysBetween(b.checkIn, b.checkOut);
  return {
    id: b.id,
    initials: inits(b.traveller?.name ?? "TU"),
    name: b.traveller?.name ?? "Traveller",
    typeIcon: LISTING_TYPE_ICON[b.listingType] ?? ("travel_agent" as IconName),
    service: b.listingTitle,
    amount: `₹${b.totalAmount.toLocaleString("en-IN")}`,
    details: [
      { l: "Check-in",  v: fmtDate(b.checkIn) },
      { l: "Duration",  v: `${days} Day${days > 1 ? "s" : ""}` },
      { l: "Guests",    v: `${b.guests} pax` },
    ],
    status: b.status,
    paymentStatus: b.paymentStatus,
  };
}

function CalendarView({ t, bookings }: { t: Palette; bookings: any[] }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const monthName = currentDate.toLocaleString("en-US", { month: "long" });
  const year = currentDate.getFullYear();
  
  const changeMonth = (delta: number) => {
    setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() + delta, 1));
  };

  const grid = getMonthDays(currentDate, bookings);

  return (
    <View>
      {/* Month nav */}
      <View
        style={{
          flexDirection: "row", alignItems: "center", justifyContent: "space-between",
          paddingHorizontal: space.lg, marginBottom: 6,
        }}
      >
        <Text style={{ fontSize: 13, fontFamily: font.displaySemi, color: t.text }}>
          {monthName} {year}
        </Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <TouchableOpacity
            onPress={() => changeMonth(-1)}
            style={{
              width: 24, height: 24, backgroundColor: t.glass, borderWidth: 1,
              borderColor: t.lineSoft, borderRadius: 12,
              alignItems: "center", justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 11, color: t.text }}>‹</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => changeMonth(1)}
            style={{
              width: 24, height: 24, backgroundColor: t.glass, borderWidth: 1,
              borderColor: t.lineSoft, borderRadius: 12,
              alignItems: "center", justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 11, color: t.text }}>›</Text>
          </TouchableOpacity>
        </View>
      </View>
      {/* Day headers */}
      <View style={{ flexDirection: "row", paddingHorizontal: space.lg, marginBottom: 4 }}>
        {DAYS_HEADER.map((d, i) => (
          <Text
            key={i}
            style={{ flex: 1, fontSize: 9, fontFamily: font.bodyBold, color: t.faint, textAlign: "center" }}
          >
            {d}
          </Text>
        ))}
      </View>
      {/* Day grid */}
      <View style={{ flexDirection: "row", flexWrap: "wrap", paddingHorizontal: space.lg, gap: 2 }}>
        {grid.map((day, i) => {
          let bg: string = t.surface;
          let textColor: string = t.text;
          let borderColor: string = t.line;
          const opacity = day.type === "faded" ? 0.35 : 1;
          if (day.type === "booked") { bg = t.accent; textColor = t.onAccent; borderColor = t.accent; }
          if (day.type === "pending") { bg = t.warmDim; textColor = t.warm; borderColor = t.warm; }
          if (day.type === "today") { borderColor = t.accent; }
          return (
            <View key={i} style={{ width: `${100 / 7}%`, paddingVertical: 2 }}>
              <View
                style={{
                  minHeight: 34, borderRadius: 6, borderWidth: 1, borderColor,
                  backgroundColor: bg, alignItems: "center", justifyContent: "center", opacity,
                }}
              >
                <Text
                  style={{
                    fontSize: 9, color: textColor,
                    fontFamily: day.type === "today" ? font.bodyBold : font.bodyMedium,
                  }}
                >
                  {day.n}
                </Text>
                {day.type === "pending" && (
                  <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: t.warm, marginTop: 1 }} />
                )}
              </View>
            </View>
          );
        })}
      </View>
      {/* Legend */}
      <View style={{ flexDirection: "row", gap: 12, paddingHorizontal: space.lg, paddingTop: 8, paddingBottom: 4 }}>
        {[{ color: t.accent, label: "Booked" }, { color: t.warmDim, label: "Pending" }].map((l) => (
          <View key={l.label} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: l.color }} />
            <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.muted }}>{l.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function BookingsScreen({ onBack }: { onBack?: () => void }) {
  const { t } = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const showCalendar = activeTab === 4;
  const router = useRouter();
  const { data: bookingsData } = useGetBusinessBookingsQuery();
  const { data: analyticsData } = useGetBusinessAnalyticsQuery();
  const [updateStatus] = useUpdateBusinessBookingStatusMutation();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const bStats = analyticsData?.data?.bookingStats ?? {};
  const totalRevenue: number = bStats.totalRevenue ?? 0;
  const pendingRevenue: number = bStats.pendingRevenue ?? 0;
  const confirmedCount: number = bStats.confirmedBookings ?? 0;
  const pendingAnalytics: number = bStats.pendingBookings ?? 0;
  const cancelledCount: number = bStats.cancelledBookings ?? 0;

  async function handleStatusUpdate(id: string, status: string) {
    setUpdatingId(id + status);
    try {
      await updateStatus({ id, status }).unwrap();
    } catch {
      Alert.alert("Error", "Failed to update booking. Please try again.");
    } finally {
      setUpdatingId(null);
    }
  }

  const allBookings: any[] = (bookingsData?.data?.items ?? []).map(mapBooking);
  const pendingCount = allBookings.filter((b: any) => b.status === "pending").length;

  const TABS_LIVE = [
    `Pending (${pendingCount})`, "Confirmed", "Upcoming", "Past", "Calendar",
  ];

  const filteredBookings = allBookings.filter((b: any) => {
    if (activeTab === 0) return b.status === "pending";
    if (activeTab === 1) return b.status === "confirmed";
    if (activeTab === 2) return b.status === "confirmed" || b.status === "pending";
    if (activeTab === 3) return b.status === "completed" || b.status === "cancelled";
    return true;
  });

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.ground }} showsVerticalScrollIndicator={false}>
      {/* ── Header ── */}
      <GradientHeader safeTop={false}>
        {onBack ? (
          <TouchableOpacity
            onPress={onBack}
            style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
          >
            <View
              style={{
                width: 30, height: 30, borderRadius: 15,
                backgroundColor: "rgba(151,178,255,0.14)",
                alignItems: "center", justifyContent: "center",
              }}
            >
              <Icon name="back" size={15} color={headerGradient.text} />
            </View>
            <Text style={{ fontSize: 15, fontFamily: font.display, color: headerGradient.text }}>
              Bookings
            </Text>
          </TouchableOpacity>
        ) : (
          <Text style={{ fontSize: 17, fontFamily: font.display, color: headerGradient.text }}>
            Bookings
          </Text>
        )}
      </GradientHeader>

      {/* ── Revenue bar — slate-dark in both modes ── */}
      <Reveal>
        <TouchableOpacity
          style={{
            margin: 12,
            backgroundColor: "#121A2E",
            borderWidth: 1,
            borderColor: "rgba(151,178,255,0.14)",
            borderRadius: radius.md,
            padding: 12,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View>
              <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: "#8EA0BE" }}>
                Total Revenue
              </Text>
              <Text
                style={{
                  fontSize: 16, fontFamily: font.display, color: "#4FD9E8",
                  fontVariant: ["tabular-nums"],
                }}
              >
                ₹{totalRevenue.toLocaleString("en-IN")}
              </Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: "#5C6B88" }}>
                Pending
              </Text>
              <Text
                style={{
                  fontSize: 13, fontFamily: font.bodyBold, color: "#E9EEF9",
                  fontVariant: ["tabular-nums"],
                }}
              >
                ₹{pendingRevenue.toLocaleString("en-IN")}
              </Text>
            </View>
            <Text style={{ fontSize: 16, color: "#5C6B88", marginLeft: 10 }}>›</Text>
          </View>
        </TouchableOpacity>
      </Reveal>

      {/* ── Status strip ── */}
      <Reveal delay={motion.stagger * 0.5}>
        <View style={{ flexDirection: "row", gap: 7, paddingHorizontal: space.lg, marginBottom: 8 }}>
          {[
            { val: String(confirmedCount), label: "Confirmed", bg: t.okDim, color: t.ok },
            { val: String(pendingAnalytics), label: "Pending", bg: t.warmDim, color: t.warm },
            { val: String(cancelledCount), label: "Cancelled", bg: t.badDim, color: t.bad },
          ].map((s) => (
            <View
              key={s.label}
              style={{ flex: 1, backgroundColor: s.bg, borderRadius: radius.md, padding: 8, alignItems: "center" }}
            >
              <Text
                style={{
                  fontSize: 14, fontFamily: font.display, color: s.color,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {s.val}
              </Text>
              <Text
                style={{
                  fontSize: 8, fontFamily: font.bodyBold, textTransform: "uppercase",
                  letterSpacing: 0.5, color: s.color, marginTop: 1,
                }}
              >
                {s.label}
              </Text>
            </View>
          ))}
        </View>
      </Reveal>

      {/* ── Filter tabs ── */}
      <Reveal delay={motion.stagger}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: space.lg, gap: 8, paddingBottom: 8 }}
        >
          {TABS_LIVE.map((f, i) => (
            <TouchableOpacity
              key={f}
              onPress={() => setActiveTab(i)}
              style={{
                flexDirection: "row", alignItems: "center", gap: 4,
                paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.pill,
                borderWidth: 1,
                borderColor: activeTab === i ? t.accent : t.line,
                backgroundColor: activeTab === i ? t.accent : t.surface,
              }}
            >
              {i === 4 ? (
                <Icon name="calendar" size={11} color={activeTab === i ? t.onAccent : t.muted} />
              ) : null}
              <Text
                style={{
                  fontSize: 10, fontFamily: font.bodySemi,
                  color: activeTab === i ? t.onAccent : t.muted,
                }}
              >
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </Reveal>

      {/* ── Calendar view ── */}
      {showCalendar && (
        <Reveal delay={motion.stagger * 1.5}>
          <CalendarView t={t} bookings={allBookings} />
        </Reveal>
      )}

      {/* ── Booking items ── */}
      {filteredBookings.map((b: any, i: number) => (
        <Reveal key={b.id} delay={motion.stagger * (1.5 + Math.min(i, 5) * 0.5)}>
          <PressableScale haptic={false} onPress={() => router.push("/(app)/biz/booking-detail" as any)}>
            <GlassCard padded={false} style={{ marginHorizontal: space.lg, marginBottom: 8, overflow: "hidden" }}>
              {/* Top row */}
              <View style={{ flexDirection: "row", alignItems: "center", gap: 9, padding: 11, paddingBottom: 10 }}>
                <View
                  style={{
                    width: 34, height: 34, borderRadius: 17,
                    backgroundColor: t.warmDim,
                    alignItems: "center", justifyContent: "center",
                  }}
                >
                  <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: t.warm }}>{b.initials}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: t.text }}>{b.name}</Text>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    <Icon name={b.typeIcon} size={11} color={t.muted} />
                    <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>{b.service}</Text>
                  </View>
                </View>
                <Text
                  style={{
                    fontSize: 13, fontFamily: font.display, color: t.accent,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {b.amount}
                </Text>
              </View>
              {/* Details strip */}
              <View style={{ flexDirection: "row", borderTopWidth: 1, borderTopColor: t.lineSoft }}>
                {b.details.map((d: any, j: number) => (
                  <View
                    key={d.l}
                    style={{
                      flex: 1, alignItems: "center", padding: 7,
                      borderRightWidth: j < b.details.length - 1 ? 1 : 0,
                      borderRightColor: t.lineSoft,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 8, fontFamily: font.bodySemi, color: t.faint,
                        textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 2,
                      }}
                    >
                      {d.l}
                    </Text>
                    <Text style={{ fontSize: 10, fontFamily: font.bodySemi, color: t.text }}>{d.v}</Text>
                  </View>
                ))}
              </View>
              {/* Actions */}
              {b.status === "pending" ? (
                <View style={{ flexDirection: "row", borderTopWidth: 1, borderTopColor: t.lineSoft }}>
                  <TouchableOpacity
                    onPress={() => handleStatusUpdate(b.id, "confirmed")}
                    disabled={!!updatingId}
                    style={{
                      flex: 1, padding: 9, alignItems: "center",
                      borderRightWidth: 1, borderRightColor: t.lineSoft,
                    }}
                  >
                    {updatingId === b.id + "confirmed" ? (
                      <ActivityIndicator size="small" color={t.ok} />
                    ) : (
                      <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.ok }}>✓ Confirm</Text>
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleStatusUpdate(b.id, "rejected")}
                    disabled={!!updatingId}
                    style={{
                      flex: 1, padding: 9, alignItems: "center",
                      borderRightWidth: 1, borderRightColor: t.lineSoft,
                    }}
                  >
                    {updatingId === b.id + "rejected" ? (
                      <ActivityIndicator size="small" color={t.bad} />
                    ) : (
                      <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.bad }}>✕ Reject</Text>
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => router.push({ pathname: "/(app)/biz/booking-detail" as any, params: { id: b.id } })}
                    style={{
                      flex: 1, padding: 9, alignItems: "center",
                      flexDirection: "row", justifyContent: "center", gap: 4,
                    }}
                  >
                    <Icon name="messages" size={12} color={t.accent} />
                    <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.accent }}>Chat</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View
                  style={{
                    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
                    backgroundColor: t.okDim, paddingHorizontal: 12, paddingVertical: 8,
                    borderTopWidth: 1, borderTopColor: t.lineSoft,
                  }}
                >
                  <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: t.ok }}>
                    {b.paymentStatus === 'paid' ? '✓ Confirmed & Paid' : b.paymentStatus === 'partial' ? '✓ Confirmed (Partially Paid)' : '✓ Confirmed'}
                  </Text>
                  <TouchableOpacity>
                    <Text style={{ fontSize: 10, fontFamily: font.bodySemi, color: t.muted }}>Details →</Text>
                  </TouchableOpacity>
                </View>
              )}
            </GlassCard>
          </PressableScale>
        </Reveal>
      ))}
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}
