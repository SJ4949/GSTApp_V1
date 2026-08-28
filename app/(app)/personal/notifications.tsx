import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useGetNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "@/store/apiSlice";
import { useFieldColors } from "./tokens";
import { FieldHeader, HeaderAction } from "@/components/ui/FieldHeader";
import { Icon, IconName } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { font, radius, space, useTheme } from "@/theme";

const FILTER_TABS = ["All", "Trips", "Social", "Bookings", "Mango"];
type NotifCategory = "trips" | "social" | "bookings" | "mango";

type Notif = {
  id: string;
  icon: IconName;
  iconBg: string;
  iconColor: string;
  title: string;
  desc: string;
  time: string;
  action?: string;
  unread: boolean;
  category: NotifCategory;
  isGroup: boolean;
  /** Set when the payload identifies a group, so the card can open that chat. */
  groupId?: string;
};

// Map backend notification types onto this screen's categories and visuals.



function sameDay(a: Date, b: Date) {
  return a.getDate() === b.getDate() && a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
}
function fmtTime(d: string) {
  const date = new Date(d);
  const now = new Date();
  const yesterday = new Date();
  yesterday.setDate(now.getDate() - 1);
  const hm = date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  if (sameDay(date, now)) return hm;
  if (sameDay(date, yesterday)) return `Yesterday, ${hm}`;
  return date.toLocaleDateString("en-IN", { month: "short", day: "numeric" }) + `, ${hm}`;
}

function NotifCard({ n, onPress }: { n: Notif; onPress: (n: Notif) => void }) {
  const C = useFieldColors();
  const { t } = useTheme();
  const handlePress = () => onPress(n);
  return (
    <TouchableOpacity
      onPress={handlePress}
      style={{
        marginHorizontal: space.lg,
        marginBottom: 8,
        backgroundColor: C.white,
        borderWidth: 1,
        borderColor: n.unread ? C.coral : C.border,
        // unread reads as a marigold rail, the same signal the Chats list uses
        borderLeftWidth: n.unread ? 3 : 1,
        borderRadius: radius.xl,
        padding: 11,
        flexDirection: "row",
        gap: 10,
        alignItems: "flex-start",
      }}
      activeOpacity={0.75}
    >
      <View
        style={{
          width: 36, height: 36, borderRadius: radius.sm, backgroundColor: n.iconBg,
          alignItems: "center", justifyContent: "center",
        }}
      >
        <Icon name={n.icon} size={18} color={n.iconColor} weight="fill" />
      </View>
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: 12, marginBottom: 2,
            fontFamily: n.unread ? font.bodyBold : font.bodySemi, color: C.text,
          }}
        >
          {n.title}
        </Text>
        <Text style={{ fontSize: 11, lineHeight: 16, fontFamily: font.bodyMedium, color: C.muted }}>
          {n.desc}
        </Text>
        <Text style={{ fontSize: 9.5, fontFamily: font.bodyMedium, color: t.faint, marginTop: 4 }}>
          {n.time}
        </Text>
        {n.action && (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 5 }}>
            <Text style={{ fontSize: 10.5, fontFamily: font.bodyBold, color: C.coralDark }}>{n.action}</Text>
            <Icon name="forward" size={11} color={C.coralDark} weight="bold" />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

function GroupLabel({ label }: { label: string }) {
  const C = useFieldColors();
  return (
    <View style={{ paddingHorizontal: space.lg, paddingTop: 12, paddingBottom: 5 }}>
      <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: C.coralDark, textTransform: "uppercase", letterSpacing: 1.3 }}>{label}</Text>
    </View>
  );
}

const TAB_CATEGORY_MAP: Record<number, NotifCategory | null> = {
  0: null,         // All
  1: "trips",
  2: "social",
  3: "bookings",
  4: "mango",
};

export default function NotificationsScreen() {
  const C = useFieldColors();
  const { t } = useTheme();

  // Colour-bearing constants live in the component so they follow the
  // active theme (they were module-level literals before).
  type Meta = { icon: IconName; iconBg: string; iconColor: string; category: NotifCategory; action?: string };
  const TYPE_META: Record<string, Meta> = {
    booking_confirmed:   { icon: "done",          iconBg: C.greenBg, iconColor: C.green,     category: "bookings", action: "View booking" },
    booking_cancelled:   { icon: "prohibit",      iconBg: C.redBg,   iconColor: C.red,       category: "bookings", action: "View details" },
    booking_reminder:    { icon: "clock",         iconBg: C.amberMid,iconColor: C.amberDark, category: "bookings", action: "View booking" },
    payment_received:    { icon: "money",         iconBg: C.greenBg, iconColor: C.green,     category: "bookings", action: "View payment" },
    new_message:         { icon: "messages",      iconBg: C.skyBg,   iconColor: C.sky,       category: "social",   action: "Reply now" },
    new_review:          { icon: "reviews",       iconBg: C.amberMid,iconColor: C.amberDark, category: "social" },
    group_update:        { icon: "groups",        iconBg: C.skyBg,   iconColor: C.sky,       category: "social",   action: "Open group" },
    ai_update:           { icon: "sparkle",       iconBg: C.coralBg, iconColor: C.coral,     category: "mango",    action: "View full list" },
    system_announcement: { icon: "bulb",          iconBg: C.skyBg,   iconColor: C.sky,       category: "trips" },
    listing_approved:    { icon: "done",          iconBg: C.greenBg, iconColor: C.green,     category: "trips" },
  };

  function toNotif(n: any): Notif {
    const type: string = n.type ?? "";
    const meta =
      TYPE_META[type] ??
      (type.includes("group")
        ? TYPE_META.group_update
        : type.includes("ai") || type.includes("mango")
          ? TYPE_META.ai_update
          : { icon: "notifications" as IconName, iconBg: C.cream2, iconColor: C.muted, category: "trips" as NotifCategory });
    return {
      id: n.id,
      icon: meta.icon,
      iconBg: meta.iconBg,
      iconColor: meta.iconColor,
      title: n.title ?? "Notification",
      desc: n.body ?? "",
      time: fmtTime(n.createdAt),
      action: meta.action,
      unread: !n.isRead,
      category: meta.category,
      isGroup: type.includes("group"),
      // The API has settled on a few names for the related entity over time;
      // take whichever is present rather than opening a group-less chat.
      groupId: n.groupId ?? n.data?.groupId ?? n.metadata?.groupId ?? n.entityId ?? undefined,
    };
  }

  const [activeTab, setActiveTab] = useState(0);
  const { data } = useGetNotificationsQuery(undefined, { pollingInterval: 60_000 });
  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead] = useMarkAllNotificationsReadMutation();

  const all: Notif[] = ((data?.data?.notifications ?? []) as any[]).map(toNotif);
  const unreadCount = all.filter((n) => n.unread).length;

  const filterNotifs = (notifs: Notif[]) => {
    const cat = TAB_CATEGORY_MAP[activeTab];
    return cat === null ? notifs : notifs.filter((n) => n.category === cat);
  };

  const now = new Date();
  const yest = new Date();
  yest.setDate(now.getDate() - 1);
  const raw: any[] = data?.data?.notifications ?? [];
  const idsToday = new Set(raw.filter((n) => sameDay(new Date(n.createdAt), now)).map((n) => n.id));
  const idsYesterday = new Set(raw.filter((n) => sameDay(new Date(n.createdAt), yest)).map((n) => n.id));

  const filtered = filterNotifs(all);
  const todayFiltered = filtered.filter((n) => idsToday.has(n.id));
  const yesterdayFiltered = filtered.filter((n) => idsYesterday.has(n.id));
  const earlierFiltered = filtered.filter((n) => !idsToday.has(n.id) && !idsYesterday.has(n.id));

  const handleCardPress = (n: Notif) => {
    if (n.unread) markRead(n.id);
    if (!n.isGroup) return;
    // A blank group-chat is a dead end, so unidentified group notifications
    // land on the Groups list instead.
    if (n.groupId) {
      router.push({
        pathname: "/(app)/personal/group-chat" as any,
        params: { groupId: n.groupId, groupName: n.title },
      });
    } else {
      router.push("/(app)/(personal-tabs)/groups" as any);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />

      <FieldHeader
        title="Notifications"
        sub={unreadCount > 0 ? `${unreadCount} unread` : "You are all caught up"}
        right={unreadCount > 0 ? <HeaderAction icon="done" label="Mark all" onPress={() => markAllRead()} /> : undefined}
      />

      {/* Filters, each with its own count */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerStyle={{ paddingHorizontal: space.lg, paddingVertical: 10, gap: 7 }}
      >
        {FILTER_TABS.map((tab, i) => {
          const on = i === activeTab;
          const cat = TAB_CATEGORY_MAP[i];
          const count = cat === null ? all.length : all.filter((n) => n.category === cat).length;
          return (
            <TouchableOpacity
              key={tab}
              activeOpacity={0.8}
              onPress={() => setActiveTab(i)}
              style={{
                flexDirection: "row", alignItems: "center", gap: 5,
                paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill,
                backgroundColor: on ? C.coralBg : C.white,
                borderWidth: 1, borderColor: on ? C.coral : C.border,
              }}
            >
              <Text style={{ fontSize: 11, fontFamily: on ? font.bodyBold : font.bodySemi, color: on ? C.coralDark : C.muted }}>
                {tab}
              </Text>
              <Text
                style={{
                  fontSize: 9.5, fontFamily: font.bodyBold,
                  color: on ? C.coralDark : t.faint, fontVariant: ["tabular-nums"],
                }}
              >
                {count}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {todayFiltered.length > 0 && (
          <>
            <GroupLabel label="Today" />
            {todayFiltered.map((n) => <NotifCard key={n.id} n={n} onPress={handleCardPress} />)}
          </>
        )}
        {yesterdayFiltered.length > 0 && (
          <>
            <GroupLabel label="Yesterday" />
            {yesterdayFiltered.map((n) => <NotifCard key={n.id} n={n} onPress={handleCardPress} />)}
          </>
        )}
        {earlierFiltered.length > 0 && (
          <>
            <GroupLabel label="Earlier" />
            {earlierFiltered.map((n) => <NotifCard key={n.id} n={n} onPress={handleCardPress} />)}
          </>
        )}
        {filtered.length === 0 && (
          <Reveal>
            <View style={{ alignItems: "center", paddingTop: 54, paddingHorizontal: 32 }}>
              <View
                style={{
                  width: 56, height: 56, borderRadius: 28, backgroundColor: C.coralBg,
                  alignItems: "center", justifyContent: "center", marginBottom: 13,
                }}
              >
                <Icon name="notifications" size={26} color={C.coral} />
              </View>
              <Text style={{ fontSize: 15, fontFamily: font.bodyBold, color: C.navy, marginBottom: 4 }}>
                Nothing here
              </Text>
              <Text style={{ fontSize: 12, fontFamily: font.bodyMedium, color: C.muted, textAlign: "center" }}>
                {activeTab === 0 ? "You have no notifications yet." : "Nothing in this category yet."}
              </Text>
            </View>
          </Reveal>
        )}
        <View style={{ height: 16 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
