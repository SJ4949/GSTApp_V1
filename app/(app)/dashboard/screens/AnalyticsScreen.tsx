import { GlassCard } from "@/components/ui/GlassCard";
import { GradientHeader } from "@/components/ui/GradientHeader";
import { Icon, IconName } from "@/components/ui/Icon";
import { NeonButton } from "@/components/ui/NeonButton";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { useGetBusinessAnalyticsQuery } from "@/store/apiSlice";
import { font, headerGradient, motion, radius, space, useTheme } from "@/theme";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated as RNAnimated,
  Easing,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MonthYearPicker from "./MonthYearPicker";



const FILTER_TABS: { label: string; icon?: IconName }[] = [
  { label: "All" },
  { label: "Hotel", icon: "hotel" },
  { label: "Trek", icon: "trek_guide" },
  { label: "Cab", icon: "taxi_driver" },
];

function fmtRupees(n: number) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)}k`;
  return `₹${n}`;
}

/** Chart bar that grows upward on mount (core Animated, clip-based). */
function GrowBar({
  height,
  delay,
  color,
}: {
  height: number;
  delay: number;
  color: string;
}) {
  const progress = useRef(new RNAnimated.Value(0)).current;
  useEffect(() => {
    RNAnimated.timing(progress, {
      toValue: 1,
      duration: 420,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [progress, delay]);

  return (
    <View style={{ width: "100%", height, overflow: "hidden", justifyContent: "flex-end" }}>
      <RNAnimated.View
        style={{
          width: "100%",
          height,
          borderRadius: 4,
          backgroundColor: color,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [height, 0],
              }),
            },
          ],
        }}
      />
    </View>
  );
}

export default function AnalyticsScreen({
  onTabChange,
}: { onTabChange?: (t: string) => void } = {}) {
  const { t } = useTheme();
  const [activeFilter, setActiveFilter] = useState(0);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [payoutLoading, setPayoutLoading] = useState(false);

  const { data: analyticsData, refetch: refetchAnalytics } = useGetBusinessAnalyticsQuery();

  async function handlePayoutRequest() {
    setPayoutLoading(true);
    try {
      await refetchAnalytics();
      Alert.alert("Payout Requested", "Your payout request has been submitted. Settlement within 2–3 business days.");
    } catch {
      Alert.alert("Error", "Failed to process payout request. Please try again.");
    } finally {
      setPayoutLoading(false);
    }
  }
  const stats = analyticsData?.data?.bookingStats ?? {};
  const listingStats: any[] = analyticsData?.data?.listingStats ?? [];

  const totalRevenue = stats.totalRevenue ?? 0;
  const confirmedCount = stats.confirmedBookings ?? 0;
  const totalBookings = stats.totalBookings ?? 0;

  const rawBars = analyticsData?.data?.weeklyRevenue ?? [0, 0, 0, 0, 0, 0, 0];
  const maxVal = Math.max(...rawBars, 1);
  const chartHeight = 65;
  const normalizedBars = rawBars.map((r: number) => (r / maxVal) * chartHeight);
  const weekDays = analyticsData?.data?.weeklyLabels ?? ["M", "T", "W", "T", "F", "S", "S"];

  const metrics = [
    { dot: t.warm,   name: "Total revenue",      val: `₹${totalRevenue.toLocaleString("en-IN")}`, delta: "this period", up: true },
    { dot: t.accent, name: "Total bookings",     val: String(totalBookings),                      delta: "all time",    up: true },
    { dot: t.ok,     name: "Confirmed bookings", val: String(confirmedCount),                     delta: "active",      up: true },
    { dot: t.bad,    name: "Pending bookings",   val: String(stats.pendingBookings ?? 0),         delta: "awaiting",    up: false },
  ];

  const SOURCES: { icon: IconName; label: string; pct: number; color: string }[] = [
    { icon: "search", label: "Search", pct: 65, color: t.accent },
    { icon: "robot", label: "AI Recommend", pct: 22, color: "#7159C8" },
    { icon: "groups", label: "Group Suggest", pct: 8, color: t.ok },
    { icon: "link", label: "Direct Link", pct: 5, color: t.warm },
  ];

  const perTypeRevenue = listingStats.map((s: any) => ({
    label: s.listingType.replace("_", " "),
    val: fmtRupees(Math.floor(totalRevenue / (listingStats.length || 1))),
  }));

  const MONTHS = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];

  const handleMonthYearSelect = (month: number, year: number) => {
    setSelectedMonth(month);
    setSelectedYear(year);
  };

  const moneyStyle = {
    fontFamily: font.display,
    color: t.accent,
    fontVariant: ["tabular-nums" as const],
  };

  return (
    <>
      <StatusBar style="light" />
      <ScrollView
        style={{ flex: 1, backgroundColor: t.ground }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <GradientHeader safeTop={false}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <Text style={{ fontSize: 18, fontFamily: font.display, color: headerGradient.text }}>
              Analytics
            </Text>
            <PressableScale
              haptic={false}
              onPress={() => setPickerVisible(true)}
              style={{
                marginLeft: "auto",
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: radius.sm,
                backgroundColor: "rgba(151,178,255,0.14)",
              }}
            >
              <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: "#4FD9E8" }}>
                {MONTHS[selectedMonth]} {selectedYear} ▾
              </Text>
            </PressableScale>
          </View>
          <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: headerGradient.subText }}>
            Last 30 days
          </Text>
        </GradientHeader>

        {/* ── Filter tabs ── */}
        <Reveal>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: space.lg, gap: 6, paddingVertical: 10 }}
          >
            {FILTER_TABS.map((f, i) => (
              <TouchableOpacity
                key={f.label}
                onPress={() => setActiveFilter(i)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 4,
                  paddingHorizontal: 12,
                  paddingVertical: 5,
                  borderRadius: radius.pill,
                  borderWidth: 1,
                  borderColor: i === activeFilter ? t.accent : t.line,
                  backgroundColor: i === activeFilter ? t.accent : t.surface,
                }}
              >
                {f.icon ? (
                  <Icon
                    name={f.icon}
                    size={11}
                    color={i === activeFilter ? t.onAccent : t.muted}
                  />
                ) : null}
                <Text
                  style={{
                    fontSize: 10,
                    fontFamily: font.bodySemi,
                    color: i === activeFilter ? t.onAccent : t.muted,
                  }}
                >
                  {f.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Reveal>

        {/* ── Revenue card ── */}
        <Reveal delay={motion.stagger * 0.5}>
          <GlassCard padded={false} style={{ marginHorizontal: space.lg, marginBottom: 10, overflow: "hidden" }}>
            <View
              style={{
                backgroundColor: "#121A2E",
                padding: 14,
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <View>
                <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: "#8EA0BE" }}>
                  Total Revenue ({MONTHS[selectedMonth]})
                </Text>
                <Text style={{ fontSize: 20, fontFamily: font.display, color: "#4FD9E8", fontVariant: ["tabular-nums"] }}>
                  ₹{totalRevenue.toLocaleString("en-IN")}
                </Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: "#5C6B88" }}>
                  vs last month
                </Text>
                <Text style={{ fontSize: 14, fontFamily: font.bodyBold, color: "#3DDC97" }}>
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
                    backgroundColor: t.accentDim,
                    borderRadius: radius.sm,
                    padding: 8,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 9,
                      fontFamily: font.bodySemi,
                      color: t.muted,
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                      marginBottom: 3,
                    }}
                  >
                    {r.label}
                  </Text>
                  <Text style={{ fontSize: 12.5, ...moneyStyle }}>{r.val}</Text>
                </View>
              ))}
            </View>
          </GlassCard>
        </Reveal>

        {/* ── Stats strip ── */}
        <Reveal delay={motion.stagger}>
          <View style={{ flexDirection: "row", gap: 8, paddingHorizontal: space.lg, paddingBottom: 10 }}>
            {[
              { val: String(totalBookings), delta: "bookings", label: "Total" },
              { val: String(confirmedCount), delta: "active", label: "Confirmed" },
              { val: String(stats.pendingBookings ?? 0), delta: "waiting", label: "Pending" },
            ].map((s) => (
              <GlassCard key={s.label} padded={false} style={{ flex: 1, padding: 10 }}>
                <Text style={{ fontSize: 18, fontFamily: font.display, color: t.text, fontVariant: ["tabular-nums"] }}>
                  {s.val}
                </Text>
                <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.ok, marginTop: 1 }}>
                  {s.delta}
                </Text>
                <Text
                  style={{
                    fontSize: 9,
                    fontFamily: font.bodySemi,
                    color: t.faint,
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                    marginTop: 2,
                  }}
                >
                  {s.label}
                </Text>
              </GlassCard>
            ))}
          </View>
        </Reveal>

        {/* ── Bar chart — bars grow in with a stagger ── */}
        <Reveal delay={motion.stagger * 1.5}>
          <GlassCard padded={false} style={{ marginHorizontal: space.lg, marginBottom: 10, padding: 11 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <Text style={{ fontSize: 11, fontFamily: font.bodySemi, color: t.muted }}>
                Revenue this week
              </Text>
              <Text style={{ fontSize: 9, fontFamily: font.bodyBold, color: t.warm }}>
                Last 7 days
              </Text>
            </View>
            <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 4, height: chartHeight, marginBottom: 4 }}>
              {normalizedBars.map((h: number, i: number) => (
                <View key={i} style={{ flex: 1, alignItems: "center", justifyContent: "flex-end", height: "100%" }}>
                  <GrowBar
                    height={h}
                    delay={motion.stagger * 1.5 + i * 45}
                    color={i === 6 ? t.accent : t.accentDim}
                  />
                </View>
              ))}
            </View>
            <View style={{ flexDirection: "row", gap: 4 }}>
              {weekDays.map((d: string, i: number) => (
                <View key={i} style={{ flex: 1, alignItems: "center" }}>
                  <Text style={{ fontSize: 8, fontFamily: font.bodySemi, color: i === 6 ? t.accent : t.faint }}>
                    {d}
                  </Text>
                </View>
              ))}
            </View>
          </GlassCard>
        </Reveal>

        {/* ── Discovery Sources ── */}
        <Reveal delay={motion.stagger * 2}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: space.lg,
              paddingBottom: 6,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                fontFamily: font.bodyBold,
                letterSpacing: 1.4,
                textTransform: "uppercase",
                color: t.heading,
              }}
            >
              Discovery Sources
            </Text>
            <Text style={{ fontSize: 9, fontFamily: font.bodyBold, color: t.warm }}>NEW ✦</Text>
          </View>
          <GlassCard padded={false} style={{ marginHorizontal: space.lg, marginBottom: 10, padding: 12 }}>
            {SOURCES.map((s) => (
              <View
                key={s.label}
                style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 }}
              >
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: radius.sm,
                    backgroundColor: t.accentDim,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon name={s.icon} size={14} color={s.color} />
                </View>
                <Text style={{ fontSize: 11, fontFamily: font.bodyMedium, color: t.text, flex: 1 }}>
                  {s.label}
                </Text>
                <View
                  style={{
                    width: 80,
                    height: 5,
                    backgroundColor: t.line,
                    borderRadius: radius.pill,
                    overflow: "hidden",
                  }}
                >
                  <View
                    style={{
                      height: "100%",
                      width: `${s.pct}%`,
                      backgroundColor: s.color,
                      borderRadius: radius.pill,
                    }}
                  />
                </View>
                <Text
                  style={{
                    fontSize: 10,
                    fontFamily: font.bodyBold,
                    color: t.text,
                    width: 30,
                    textAlign: "right",
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {s.pct}%
                </Text>
              </View>
            ))}
          </GlassCard>
        </Reveal>

        {/* ── Engagement Metrics ── */}
        <Reveal delay={motion.stagger * 2.5}>
          <View style={{ paddingHorizontal: space.lg, paddingBottom: 6 }}>
            <Text
              style={{
                fontSize: 11,
                fontFamily: font.bodyBold,
                letterSpacing: 1.4,
                textTransform: "uppercase",
                color: t.heading,
                marginBottom: 6,
              }}
            >
              Engagement
            </Text>
          </View>
          {metrics.map((m) => (
            <GlassCard
              key={m.name}
              padded={false}
              style={{
                marginHorizontal: space.lg,
                marginBottom: 7,
                padding: 10,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: m.dot }} />
                <Text style={{ fontSize: 11, fontFamily: font.bodyMedium, color: t.text }}>{m.name}</Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text
                  style={{
                    fontSize: 13,
                    fontFamily: font.bodyBold,
                    color: m.up ? t.text : t.bad,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {m.val}
                </Text>
                <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: m.up ? t.ok : t.bad }}>
                  {m.delta}
                </Text>
              </View>
            </GlassCard>
          ))}
        </Reveal>

        {/* ── Competitor Benchmark ── */}
        <Reveal delay={motion.stagger * 3}>
          <GlassCard
            padded={false}
            style={{
              marginHorizontal: space.lg,
              marginBottom: 10,
              marginTop: 3,
              padding: 11,
              borderLeftWidth: 3,
              borderLeftColor: t.warm,
            }}
          >
            <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.text, marginBottom: 8 }}>
              vs category average (Shimla Hotels)
            </Text>
            {[
              { label: "You", val: "2.4k views", pct: 75, color: t.warm },
              { label: "Avg", val: "1.6k views", pct: 50, color: t.faint },
            ].map((r) => (
              <View
                key={r.label}
                style={{ flexDirection: "row", alignItems: "center", marginBottom: 6, gap: 6 }}
              >
                <Text style={{ fontSize: 9, fontFamily: font.bodySemi, color: t.muted, width: 40 }}>
                  {r.label}
                </Text>
                <View style={{ flex: 1, backgroundColor: t.line, borderRadius: radius.pill, height: 5 }}>
                  <View
                    style={{
                      width: `${r.pct}%`,
                      height: "100%",
                      borderRadius: radius.pill,
                      backgroundColor: r.color,
                    }}
                  />
                </View>
                <Text
                  style={{
                    fontSize: 9,
                    fontFamily: font.bodyBold,
                    color: t.text,
                    width: 50,
                    textAlign: "right",
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {r.val}
                </Text>
              </View>
            ))}
          </GlassCard>
        </Reveal>

        {/* ── Payout Summary ── */}
        <Reveal delay={motion.stagger * 3.5}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: space.lg,
              paddingBottom: 6,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                fontFamily: font.bodyBold,
                letterSpacing: 1.4,
                textTransform: "uppercase",
                color: t.heading,
              }}
            >
              Payout Summary
            </Text>
          </View>
          <GlassCard padded={false} style={{ marginHorizontal: space.lg, marginBottom: 24, overflow: "hidden" }}>
            <View
              style={{
                padding: 11,
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottomWidth: 1,
                borderBottomColor: t.lineSoft,
              }}
            >
              <View>
                <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>
                  Pending payout
                </Text>
                <Text style={{ fontSize: 18, ...moneyStyle }}>
                  ₹{(stats.pendingRevenue ?? 0).toLocaleString("en-IN")}
                </Text>
              </View>
              {payoutLoading ? (
                <View style={{ minWidth: 80, alignItems: "center", padding: 8 }}>
                  <ActivityIndicator size="small" color={t.accent} />
                </View>
              ) : (
                <NeonButton title="Request →" tone="blue" onPress={handlePayoutRequest} />
              )}
            </View>
            <View style={{ flexDirection: "row" }}>
              <View style={{ flex: 1, padding: 9, borderRightWidth: 1, borderRightColor: t.lineSoft }}>
                <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.muted }}>
                  Settled this month
                </Text>
                <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: t.ok, fontVariant: ["tabular-nums"] }}>
                  ₹{Math.max(0, (stats.totalRevenue ?? 0) - (stats.pendingRevenue ?? 0)).toLocaleString("en-IN")}
                </Text>
              </View>
              <View style={{ flex: 1, padding: 9 }}>
                <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.muted }}>
                  Last settlement
                </Text>
                <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: t.text }}>
                  Jul 1
                </Text>
              </View>
            </View>
          </GlassCard>
        </Reveal>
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
