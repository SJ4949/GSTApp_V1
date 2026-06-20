import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { P } from "./tokens";

const GROUP_NOTIF_IDS = new Set(["n0a", "n0b", "n0c", "n3", "n5b", "n5c"]);

const FILTER_TABS = ["All", "Trips ✈️", "Social", "Bookings", "Mango 🐒"];
type NotifCategory = "trips" | "social" | "bookings" | "mango";

type Notif = {
  id: string;
  icon: string;
  iconBg: string;
  title: string;
  desc: string;
  time: string;
  action?: string;
  unread: boolean;
  category: NotifCategory;
};

const TODAY_NOTIFS: Notif[] = [
  {
    id: "n0a",
    icon: "👥",
    iconBg: P.greenBg,
    title: "Aarav joined Manali Trekkers!",
    desc: "You joined Manali Trekkers. Say hello — the group chat is now open for you.",
    time: "7:45 AM",
    action: "Open group chat →",
    unread: true,
    category: "social",
  },
  {
    id: "n0b",
    icon: "🔔",
    iconBg: P.lilacBg,
    title: "New member in Spiti Adventure Crew",
    desc: "priya_explorers just joined your group Spiti Adventure Crew. Welcome her to the team!",
    time: "7:50 AM",
    action: "Open group →",
    unread: true,
    category: "social",
  },
  {
    id: "n0c",
    icon: "⏳",
    iconBg: P.amberMid,
    title: "Join Request · Senior Mountain Club",
    desc: "Your request to join Senior Mountain Club is pending group approval. You'll be notified once members vote.",
    time: "7:55 AM",
    unread: true,
    category: "social",
  },
  {
    id: "n1",
    icon: "⏳",
    iconBg: "#FEF3C7",
    title: "Trip Countdown · Manali in 7 days!",
    desc: "Your Manali trip starts Jun 14. Check if everything is ready — hotels, transport, guides.",
    time: "8:00 AM",
    action: "View trip →",
    unread: true,
    category: "trips",
  },
  {
    id: "n2",
    icon: "🎒",
    iconBg: P.coralBg,
    title: "Mango's Packing List Ready",
    desc: "For Manali (Jun 14): Warm layers, waterproof jacket, sunscreen SPF50, trekking poles… 18 items total.",
    time: "8:05 AM",
    action: "View full list →",
    unread: true,
    category: "mango",
  },
  {
    id: "n3",
    icon: "👥",
    iconBg: P.lilacBg,
    title: "Group Chat Nudge",
    desc: "Your Spiti Adventure group hasn't been active for 48 hours. Trip is in 7 days — time to coordinate!",
    time: "9:00 AM",
    action: "Open group →",
    unread: true,
    category: "social",
  },
  {
    id: "n4",
    icon: "⛈️",
    iconBg: P.skyBg,
    title: "Weather Alert – Manali",
    desc: "Heavy rainfall expected Jun 16–17 at your destination. Consider adjusting your Rohtang Pass day.",
    time: "10:30 AM",
    action: "Update itinerary →",
    unread: true,
    category: "trips",
  },
];

const YESTERDAY_NOTIFS: Notif[] = [
  {
    id: "n5",
    icon: "✅",
    iconBg: P.greenBg,
    title: "Booking Confirmed!",
    desc: "Himalayan Ventures confirmed your Spiti Trek · Jun 14–20 · ₹8,400",
    time: "Yesterday, 3:00 PM",
    action: "View booking →",
    unread: false,
    category: "bookings",
  },
  {
    id: "n5b",
    icon: "✅",
    iconBg: P.greenBg,
    title: "Join Request Accepted · Spiti Adventure Crew",
    desc: "The group voted to accept saurav_m. He is now a member of Spiti Adventure Crew — say hi!",
    time: "Yesterday, 2:30 PM",
    action: "Open group →",
    unread: false,
    category: "social",
  },
  {
    id: "n5c",
    icon: "🚫",
    iconBg: P.redBg,
    title: "Group Full · Himalayan Wanderers",
    desc: "Himalayan Wanderers has reached its 6-member limit. You cannot join until the creator increases the group size.",
    time: "Yesterday, 1:45 PM",
    unread: false,
    category: "social",
  },
  {
    id: "n6",
    icon: "👤",
    iconBg: P.lilacBg,
    title: "rohan_adventures started following you",
    desc: "You have 2 mutual trips and similar travel style.",
    time: "Yesterday, 1:00 PM",
    action: "View profile →",
    unread: false,
    category: "social",
  },
  {
    id: "n7",
    icon: "🌸",
    iconBg: P.amberMid,
    title: "Season Alert · Coorg Bloom!",
    desc: "Your Wishlisted destination Coorg enters peak bloom season in 3 weeks. Don't miss it!",
    time: "Yesterday, 10:00 AM",
    action: "Plan trip →",
    unread: false,
    category: "trips",
  },
];

function NotifCard({ n }: { n: Notif }) {
  const isGroupNotif = GROUP_NOTIF_IDS.has(n.id);
  const handlePress = () => {
    if (isGroupNotif && n.action && n.action.includes("group")) {
      router.push("/(app)/personal/group-chat");
    }
  };
  return (
    <TouchableOpacity
      onPress={handlePress}
      style={{
        marginHorizontal: 16,
        marginBottom: 7,
        backgroundColor: n.unread ? P.coralBg : "#fff",
        borderWidth: 1.5,
        borderColor: n.unread ? P.coralLight : P.border,
        borderRadius: 12,
        padding: 11,
        flexDirection: "row",
        gap: 9,
        alignItems: "flex-start",
      }}
      activeOpacity={0.75}
    >
      <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: n.iconBg, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ fontSize: 17 }}>{n.icon}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 11, fontWeight: "600", color: P.text, marginBottom: 2 }}>{n.title}</Text>
        <Text style={{ fontSize: 10, color: P.muted, lineHeight: 14 }}>{n.desc}</Text>
        <Text style={{ fontSize: 9, color: P.muted, marginTop: 3 }}>{n.time}</Text>
        {n.action && (
          <Text style={{ fontSize: 10, color: P.coral, fontWeight: "500", marginTop: 3 }}>{n.action}</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

function GroupLabel({ label }: { label: string }) {
  return (
    <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 }}>
      <Text style={{ fontSize: 10, fontWeight: "600", color: P.muted, textTransform: "uppercase", letterSpacing: 0.6 }}>{label}</Text>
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
  const [activeTab, setActiveTab] = useState(0);

  const filterNotifs = (notifs: Notif[]) => {
    const cat = TAB_CATEGORY_MAP[activeTab];
    return cat === null ? notifs : notifs.filter((n) => n.category === cat);
  };

  const todayFiltered = filterNotifs(TODAY_NOTIFS);
  const yesterdayFiltered = filterNotifs(YESTERDAY_NOTIFS);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: P.cream }} edges={["top", "bottom"]}>
      <StatusBar style="dark" backgroundColor="#fff" />

      {/* Header */}
      <View style={{ backgroundColor: "#fff" }}>
        <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ fontFamily: "serif", fontSize: 17, color: P.navy }}>Notifications</Text>
          <TouchableOpacity>
            <Text style={{ fontSize: 11, color: P.coral }}>Mark all read</Text>
          </TouchableOpacity>
        </View>

        {/* Filter tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 8, gap: 7 }}>
          {FILTER_TABS.map((tab, i) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(i)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 5,
                borderRadius: 20,
                backgroundColor: i === activeTab ? P.coral : "#fff",
                borderWidth: 1,
                borderColor: i === activeTab ? P.coral : P.border,
              }}
            >
              <Text style={{ fontSize: 10, fontWeight: i === activeTab ? "600" : "400", color: i === activeTab ? "#fff" : P.muted }}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {todayFiltered.length > 0 && (
          <>
            <GroupLabel label="Today" />
            {todayFiltered.map((n) => <NotifCard key={n.id} n={n} />)}
          </>
        )}
        {yesterdayFiltered.length > 0 && (
          <>
            <GroupLabel label="Yesterday" />
            {yesterdayFiltered.map((n) => <NotifCard key={n.id} n={n} />)}
          </>
        )}
        {todayFiltered.length === 0 && yesterdayFiltered.length === 0 && (
          <View style={{ alignItems: "center", paddingTop: 48, paddingBottom: 32 }}>
            <Text style={{ fontSize: 32, marginBottom: 10 }}>🔔</Text>
            <Text style={{ fontSize: 14, fontWeight: "700", color: P.navy, marginBottom: 4 }}>No notifications here</Text>
            <Text style={{ fontSize: 11, color: P.muted }}>Nothing in this category yet</Text>
          </View>
        )}
        <View style={{ height: 16 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
