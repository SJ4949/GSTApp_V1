import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useGetBusinessAnalyticsQuery } from "@/store/apiSlice";
import { C } from "../tokens";
import MonthYearPicker from "./MonthYearPicker";

const BARS = [40, 54, 36, 62, 49, 55, 30];
const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const maxBar = 65;

const SOURCES = [
  { icon: "🔍", label: "Search", pct: 65, color: C.navy },
  { icon: "🤖", label: "AI Recommend", pct: 22, color: C.teal },
  { icon: "👥", label: "Group Suggest", pct: 8, color: C.green },
  { icon: "🔗", label: "Direct Link", pct: 5, color: C.amber },
];

const FILTER_TABS = ["All", "🏨 Hotel", "🏕️ Trek", "🚕 Cab"];

function fmtRupees(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)}k`;
  return `₹${n}`;
}

export default function AnalyticsScreen({
  onTabChange,
}: { onTabChange?: (t: string) => void } = {}) {
  const [activeFilter, setActiveFilter] = useState(0);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const { data: analyticsData } = useGetBusinessAnalyticsQuery();
  const stats = analyticsData?.data?.bookingStats ?? {};
  const listingStats: any[] = analyticsData?.data?.listingStats ?? [];

  const totalRevenue = stats.totalRevenue ?? 0;
  const confirmedCount = stats.confirmedBookings ?? 0;
  const totalBookings = stats.totalBookings ?? 0;

  const metrics = [
    { dot: C.amber,  name: "Total revenue",      val: `₹${totalRevenue.toLocaleString("en-IN")}`, delta: "this period", up: true },
    { dot: C.navy,   name: "Total bookings",      val: String(totalBookings),                       delta: "all time",    up: true },
    { dot: C.green,  name: "Confirmed bookings",  val: String(confirmedCount),                      delta: "active",      up: true },
    { dot: C.red,    name: "Pending bookings",     val: String(stats.pendingBookings ?? 0),          delta: "awaiting",    up: false },
  ];

  const perTypeRevenue = listingStats.map((s: any) => ({
    label: s.listingType.replace("_", " "),
    val: fmtRupees(Math.floor(totalRevenue / (listingStats.length || 1))),
  }));

  const MONTHS = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const handleMonthYearSelect = (month: number, year: number) => {
    setSelectedMonth(month);
    setSelectedYear(year);
  };
  return (
    <>
      <StatusBar style="light" backgroundColor={C.navy} />
      <ScrollView
        style={{ flex: 1, backgroundColor: C.cream }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View
          style={{
            backgroundColor: C.navy,
            paddingHorizontal: 20,
            paddingTop: 48,
            paddingBottom: 18,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              marginBottom: 10,
            }}
          >
            <Text style={{ fontSize: 18, fontWeight: "700", color: "#fff" }}>
              Analytics
            </Text>
            <TouchableOpacity
              onPress={() => setPickerVisible(true)}
              style={{
                marginLeft: "auto",
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 8,
                backgroundColor: "rgba(255,255,255,0.15)",
              }}
            >
              <Text style={{ fontSize: 11, color: C.amber, fontWeight: "600" }}>
                {MONTHS[selectedMonth]} {selectedYear} ▾
              </Text>
            </TouchableOpacity>
          </View>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>
            Last 30 days
          </Text>
        </View>

        {/* Filter tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 16,
            gap: 6,
            paddingVertical: 10,
          }}
        >
          {FILTER_TABS.map((t, i) => (
            <TouchableOpacity
              key={t}
              onPress={() => setActiveFilter(i)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 5,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: i === activeFilter ? C.navy : C.border,
                backgroundColor: i === activeFilter ? C.navy : "#fff",
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "500",
                  color: i === activeFilter ? "#fff" : C.muted,
                }}
              >
                {t}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Revenue card */}
        <View
          style={{
            marginHorizontal: 16,
            marginBottom: 10,
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: C.border,
            borderRadius: 14,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              backgroundColor: C.navy,
              padding: 14,
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <View>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.5)" }}>
                Total Revenue (Jul)
              </Text>
              <Text style={{ fontSize: 20, fontWeight: "700", color: C.amber }}>
                ₹{totalRevenue.toLocaleString("en-IN")}
              </Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.45)" }}>
                vs last month
              </Text>
              <Text style={{ fontSize: 14, color: C.green, fontWeight: "600" }}>
                ↑ 21%
              </Text>
            </View>
          </View>
          <View style={{ flexDirection: "row", padding: 10, gap: 8 }}>
            {(perTypeRevenue.length ? perTypeRevenue : [{ label: "Total", val: fmtRupees(totalRevenue) }]).map((r: any) => (
              <View
                key={r.label}
                style={{
                  flex: 1,
                  backgroundColor: C.cream,
                  borderRadius: 8,
                  padding: 8,
                }}
              >
                <Text
                  style={{
                    fontSize: 9,
                    color: C.muted,
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                    marginBottom: 3,
                  }}
                >
                  {r.label}
                </Text>
                <Text
                  style={{ fontSize: 12, fontWeight: "600", color: C.text }}
                >
                  {r.val}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Stats strip */}
        <View
          style={{
            flexDirection: "row",
            gap: 8,
            paddingHorizontal: 16,
            paddingBottom: 10,
          }}
        >
          {[
            { val: String(totalBookings), delta: "bookings", label: "Total" },
            { val: String(confirmedCount), delta: "active", label: "Confirmed" },
            { val: String(stats.pendingBookings ?? 0), delta: "waiting", label: "Pending" },
          ].map((s) => (
            <View
              key={s.label}
              style={{
                flex: 1,
                backgroundColor: "#fff",
                borderWidth: 1.5,
                borderColor: C.border,
                borderRadius: 12,
                padding: 10,
              }}
            >
              <Text style={{ fontSize: 18, fontWeight: "700", color: C.text }}>
                {s.val}
              </Text>
              <Text style={{ fontSize: 10, color: C.green, marginTop: 1 }}>
                {s.delta}
              </Text>
              <Text
                style={{
                  fontSize: 9,
                  color: C.muted,
                  textTransform: "uppercase",
                  marginTop: 2,
                }}
              >
                {s.label}
              </Text>
            </View>
          ))}
        </View>

        {/* Bar chart */}
        <View
          style={{
            marginHorizontal: 16,
            marginBottom: 10,
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: C.border,
            borderRadius: 14,
            padding: 11,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <Text style={{ fontSize: 11, color: C.muted, fontWeight: "500" }}>
              Views this week
            </Text>
            <Text style={{ fontSize: 9, color: C.amber }}>
              ↑ 12% vs last week
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "flex-end",
              gap: 4,
              height: 65,
              marginBottom: 4,
            }}
          >
            {BARS.map((h, i) => (
              <View
                key={i}
                style={{
                  flex: 1,
                  alignItems: "center",
                  justifyContent: "flex-end",
                  height: "100%",
                }}
              >
                <View
                  style={{
                    width: "100%",
                    height: (h / maxBar) * 65,
                    borderRadius: 4,
                    backgroundColor: i === 3 ? C.amber : C.amberMid,
                  }}
                />
              </View>
            ))}
          </View>
          <View style={{ flexDirection: "row", gap: 4 }}>
            {DAYS.map((d, i) => (
              <View key={i} style={{ flex: 1, alignItems: "center" }}>
                <Text style={{ fontSize: 8, color: C.muted }}>{d}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Discovery Sources */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 16,
            paddingBottom: 6,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "600", color: C.navy }}>
            Discovery Sources
          </Text>
          <Text style={{ fontSize: 9, color: C.amber }}>NEW ✦</Text>
        </View>
        <View
          style={{
            marginHorizontal: 16,
            marginBottom: 10,
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: C.border,
            borderRadius: 14,
            padding: 12,
          }}
        >
          {SOURCES.map((s) => (
            <View
              key={s.label}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                marginBottom: 8,
              }}
            >
              <View
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  backgroundColor: C.cream2,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 13 }}>{s.icon}</Text>
              </View>
              <Text style={{ fontSize: 11, color: C.text, flex: 1 }}>
                {s.label}
              </Text>
              <View
                style={{
                  width: 80,
                  height: 5,
                  backgroundColor: C.border,
                  borderRadius: 20,
                  overflow: "hidden",
                }}
              >
                <View
                  style={{
                    height: "100%",
                    width: `${s.pct}%`,
                    backgroundColor: s.color,
                    borderRadius: 20,
                  }}
                />
              </View>
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "600",
                  color: C.navy,
                  width: 30,
                  textAlign: "right",
                }}
              >
                {s.pct}%
              </Text>
            </View>
          ))}
        </View>

        {/* Engagement Metrics */}
        <View style={{ paddingHorizontal: 16, paddingBottom: 6 }}>
          <Text
            style={{
              fontSize: 12,
              fontWeight: "600",
              color: C.navy,
              marginBottom: 6,
            }}
          >
            Engagement
          </Text>
        </View>
        {metrics.map((m) => (
          <View
            key={m.name}
            style={{
              marginHorizontal: 16,
              marginBottom: 7,
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: C.border,
              borderRadius: 12,
              padding: 10,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: m.dot,
                }}
              />
              <Text style={{ fontSize: 11, color: C.text }}>{m.name}</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "600",
                  color: m.up ? C.text : C.red,
                }}
              >
                {m.val}
              </Text>
              <Text
                style={{
                  fontSize: 9,
                  fontWeight: "500",
                  color: m.up ? C.green : C.red,
                }}
              >
                {m.delta}
              </Text>
            </View>
          </View>
        ))}

        {/* Competitor Benchmark */}
        <View
          style={{
            marginHorizontal: 16,
            marginBottom: 10,
            backgroundColor: C.amberLight,
            borderWidth: 1,
            borderColor: C.border,
            borderRadius: 12,
            padding: 11,
          }}
        >
          <Text
            style={{
              fontSize: 11,
              fontWeight: "600",
              color: C.navy,
              marginBottom: 8,
            }}
          >
            vs category average (Shimla Hotels)
          </Text>
          {[
            { label: "You", val: "2.4k views", pct: 75, color: C.amber },
            {
              label: "Avg",
              val: "1.6k views",
              pct: 50,
              color: C.navy,
              opacity: 0.3,
            },
          ].map((r) => (
            <View
              key={r.label}
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 6,
                gap: 6,
              }}
            >
              <Text style={{ fontSize: 9, color: C.muted, width: 40 }}>
                {r.label}
              </Text>
              <View
                style={{
                  flex: 1,
                  backgroundColor: C.border,
                  borderRadius: 20,
                  height: 5,
                }}
              >
                <View
                  style={{
                    width: `${r.pct}%`,
                    height: "100%",
                    borderRadius: 20,
                    backgroundColor: r.color,
                    opacity: r.opacity ?? 1,
                  }}
                />
              </View>
              <Text
                style={{
                  fontSize: 9,
                  fontWeight: "600",
                  color: C.navy,
                  width: 50,
                  textAlign: "right",
                }}
              >
                {r.val}
              </Text>
            </View>
          ))}
        </View>

        {/* Payout Summary */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 16,
            paddingBottom: 6,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "600", color: C.navy }}>
            Payout Summary
          </Text>
        </View>
        <View
          style={{
            marginHorizontal: 16,
            marginBottom: 24,
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: C.border,
            borderRadius: 14,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              padding: 11,
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              borderBottomWidth: 1,
              borderBottomColor: C.border,
            }}
          >
            <View>
              <Text style={{ fontSize: 10, color: C.muted }}>
                Pending payout
              </Text>
              <Text style={{ fontSize: 18, fontWeight: "700", color: C.amber }}>
                ₹38,200
              </Text>
            </View>
            <TouchableOpacity
              style={{
                backgroundColor: C.navy,
                borderRadius: 8,
                paddingHorizontal: 12,
                paddingVertical: 7,
              }}
            >
              <Text style={{ fontSize: 10, fontWeight: "600", color: "#fff" }}>
                Request →
              </Text>
            </TouchableOpacity>
          </View>
          <View style={{ flexDirection: "row" }}>
            <View
              style={{
                flex: 1,
                padding: 9,
                borderRightWidth: 1,
                borderRightColor: C.border,
              }}
            >
              <Text style={{ fontSize: 9, color: C.muted }}>
                Settled this month
              </Text>
              <Text style={{ fontSize: 12, fontWeight: "600", color: C.green }}>
                ₹85,800
              </Text>
            </View>
            <View style={{ flex: 1, padding: 9 }}>
              <Text style={{ fontSize: 9, color: C.muted }}>
                Last settlement
              </Text>
              <Text style={{ fontSize: 12, fontWeight: "600", color: C.text }}>
                Jul 1
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
      <MonthYearPicker
        visible={pickerVisible}
        onClose={() => setPickerVisible(false)}
        onConfirm={handleMonthYearSelect}
        initialMonth={selectedMonth}
        initialYear={selectedYear}
      />
    </>
  );
}
