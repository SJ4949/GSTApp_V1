import { GlassCard } from "@/components/ui/GlassCard";
import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { SkeletonGroup } from "@/components/ui/Skeleton";
import {
  useGetNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "@/store/apiSlice";
import { font, motion, Palette, radius, space, useTheme } from "@/theme";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";

const VIOLET = "#7159C8";
const VIOLET_DIM = "rgba(113,89,200,0.14)";

/** icon + tint per notification type — solid duotone glyphs, never emoji */
const TYPE_STYLE: Record<string, { icon: IconName; key: "ok" | "bad" | "accent" | "warm" | "violet" }> = {
  booking_confirmed: { icon: "check", key: "ok" },
  booking_cancelled: { icon: "close", key: "bad" },
  new_message: { icon: "messages", key: "accent" },
  new_review: { icon: "reviews", key: "warm" },
  payment_received: { icon: "card", key: "ok" },
  listing_approved: { icon: "check", key: "ok" },
  listing_rejected: { icon: "close", key: "bad" },
  booking_reminder: { icon: "calendar", key: "accent" },
  system_announcement: { icon: "sparkle", key: "violet" },
};

function typeTint(t: Palette, key: "ok" | "bad" | "accent" | "warm" | "violet") {
  if (key === "ok") return { bg: t.okDim, color: t.ok };
  if (key === "bad") return { bg: t.badDim, color: t.bad };
  if (key === "warm") return { bg: t.warmDim, color: t.warm };
  if (key === "violet") return { bg: VIOLET_DIM, color: VIOLET };
  return { bg: t.accentDim, color: t.accent };
}

const TYPE_ACTION: Record<string, string> = {
  booking_confirmed: "View booking →",
  booking_cancelled: "View details →",
  new_message: "Reply now →",
  new_review: "Reply to review →",
  payment_received: "View payment →",
  listing_approved: "View live listing →",
  listing_rejected: "Review feedback →",
  booking_reminder: "Approve or Decline →",
  system_announcement: "Learn more →",
};

function isToday(d: string) {
  const now = new Date();
  const date = new Date(d);
  return date.getDate() === now.getDate() && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
}
function isYesterday(d: string) {
  const y = new Date();
  y.setDate(y.getDate() - 1);
  const date = new Date(d);
  return date.getDate() === y.getDate() && date.getMonth() === y.getMonth() && date.getFullYear() === y.getFullYear();
}
function fmtTime(d: string) {
  const date = new Date(d);
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH} hour${diffH > 1 ? "s" : ""} ago`;
  return date.toLocaleDateString("en-IN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

const FILTER_TABS = ["All", "Reviews", "Bookings", "System"];

const TAB_TYPES: Record<number, string[]> = {
  1: ["new_review"],
  2: ["booking_confirmed", "booking_cancelled", "booking_reminder", "payment_received"],
  3: ["listing_approved", "listing_rejected", "system_announcement"],
};

export default function NotificationsScreen() {
  const { t } = useTheme();
  const { data, isLoading } = useGetNotificationsQuery(undefined, { pollingInterval: 60_000 });
  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead] = useMarkAllNotificationsReadMutation();
  const [activeTab, setActiveTab] = useState(0);

  const notifications: any[] = data?.data?.notifications ?? [];

  const filtered = activeTab === 0
    ? notifications
    : notifications.filter((n: any) => (TAB_TYPES[activeTab] ?? []).includes(n.type));

  const todayNotifs = filtered.filter((n: any) => isToday(n.createdAt));
  const yesterdayNotifs = filtered.filter((n: any) => isYesterday(n.createdAt));
  const olderNotifs = filtered.filter((n: any) => !isToday(n.createdAt) && !isYesterday(n.createdAt));

  function NotifCard({ n }: { n: any }) {
    const style = TYPE_STYLE[n.type] ?? { icon: "notifications" as IconName, key: "accent" as const };
    const tint = typeTint(t, style.key);
    return (
      <PressableScale haptic={false} onPress={() => { if (!n.isRead) markRead(n.id); }}>
        <GlassCard
          padded={false}
          style={{
            marginHorizontal: space.lg, marginBottom: 7, padding: 11,
            flexDirection: "row", gap: 9, alignItems: "flex-start",
            borderColor: !n.isRead ? "rgba(255,168,92,0.35)" : undefined,
            borderLeftWidth: !n.isRead ? 3 : 1,
            borderLeftColor: !n.isRead ? t.warm : t.line,
          }}
        >
          <View
            style={{
              width: 34, height: 34, borderRadius: radius.sm,
              backgroundColor: tint.bg,
              alignItems: "center", justifyContent: "center",
            }}
          >
            <Icon name={style.icon} size={17} color={tint.color} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.text, marginBottom: 2 }}>
              {n.title}
            </Text>
            <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted, lineHeight: 14 }}>
              {n.body}
            </Text>
            <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.faint, marginTop: 3 }}>
              {fmtTime(n.createdAt)}
            </Text>
            {TYPE_ACTION[n.type] && (
              <Text style={{ fontSize: 10, fontFamily: font.bodySemi, color: t.accent, marginTop: 3 }}>
                {TYPE_ACTION[n.type]}
              </Text>
            )}
          </View>
          {!n.isRead && (
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: t.warm, marginTop: 4 }} />
          )}
        </GlassCard>
      </PressableScale>
    );
  }

  function Section({ label, items, order }: { label: string; items: any[]; order: number }) {
    if (!items.length) return null;
    return (
      <Reveal delay={motion.stagger * order}>
        <View style={{ paddingHorizontal: space.lg, paddingTop: 8, paddingBottom: 4 }}>
          <Text
            style={{
              fontSize: 10, fontFamily: font.bodyBold, color: t.heading,
              textTransform: "uppercase", letterSpacing: 1.4,
            }}
          >
            {label}
          </Text>
        </View>
        {items.map((n) => <NotifCard key={n.id} n={n} />)}
      </Reveal>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.ground }}>
      <View
        style={{
          backgroundColor: t.surface, paddingTop: 12, paddingHorizontal: space.lg,
          paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: t.lineSoft,
        }}
      >
        <View style={{ flexDirection: "row", justifyContent: "flex-end", alignItems: "center", marginBottom: 8 }}>
          <TouchableOpacity onPress={() => markAllRead()}>
            <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.accent }}>
              Mark all read
            </Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {FILTER_TABS.map((f, i) => (
            <TouchableOpacity
              key={f}
              onPress={() => setActiveTab(i)}
              style={{
                paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.pill,
                borderWidth: 1,
                borderColor: i === activeTab ? t.accent : t.line,
                backgroundColor: i === activeTab ? t.accent : t.glass,
              }}
            >
              <Text
                style={{
                  fontSize: 10, fontFamily: font.bodySemi,
                  color: i === activeTab ? t.onAccent : t.muted,
                }}
              >
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {isLoading ? (
        <View style={{ padding: space.lg }}>
          <SkeletonGroup rows={6} height={70} />
        </View>
      ) : (
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          {filtered.length === 0 && (
            <Reveal>
              <View style={{ alignItems: "center", marginTop: 60, paddingHorizontal: 32 }}>
                <View
                  style={{
                    width: 56, height: 56, borderRadius: radius.pill,
                    backgroundColor: t.accentDim,
                    alignItems: "center", justifyContent: "center", marginBottom: 10,
                  }}
                >
                  <Icon name="notifications" size={26} color={t.accent} />
                </View>
                <Text style={{ fontSize: 13, fontFamily: font.displaySemi, color: t.text, marginBottom: 4 }}>
                  No notifications
                </Text>
                <Text style={{ fontSize: 11, fontFamily: font.bodyMedium, color: t.muted, textAlign: "center" }}>
                  You're all caught up!
                </Text>
              </View>
            </Reveal>
          )}
          <Section label="Today" items={todayNotifs} order={0} />
          <Section label="Yesterday" items={yesterdayNotifs} order={1} />
          <Section label="Earlier" items={olderNotifs} order={2} />
          <View style={{ height: 24 }} />
        </ScrollView>
      )}
    </View>
  );
}
