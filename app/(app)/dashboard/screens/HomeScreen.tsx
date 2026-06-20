import { router } from "expo-router";
import React from "react";
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useAppSelector } from "@/store/hooks";
import { selectCurrentUser } from "@/store/authSlice";
import { useGetBusinessListingsQuery, useGetBusinessBookingsQuery, useGetNotificationsQuery, useUpdateBusinessBookingStatusMutation } from "@/store/apiSlice";
import { C } from "../tokens";

const LISTING_ICON: Record<string, string> = {
  hotel: "🏨", trek_guide: "🏕️", adventure_activity: "🪂",
  taxi_driver: "🚕", travel_agent: "✈️", gear_apparel: "🎒", ride_rental: "🏍️",
};
const LISTING_LABEL: Record<string, string> = {
  hotel: "Hotel", trek_guide: "Trek Guide", adventure_activity: "Adventure",
  taxi_driver: "Cab / Taxi", travel_agent: "Travel Agent", gear_apparel: "Gear", ride_rental: "Rental",
};
const HEALTH_SCORE: Record<string, string> = {
  hotel: "79", trek_guide: "91", adventure_activity: "85",
  taxi_driver: "62", travel_agent: "88", gear_apparel: "74", ride_rental: "68",
};

function initials(name: string) {
  return name.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);
}
function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}

const QUICK = [
  {
    icon: "💬",
    title: "Messages",
    sub: "3 unread · 3/5 used",
    subColor: C.red,
    bg: C.amberMid,
    tab: "messages",
  },
  {
    icon: "＋",
    title: "New Listing",
    sub: "7 categories",
    subColor: C.muted,
    bg: C.greenBg,
    tab: "add",
  },
  {
    icon: "⭐",
    title: "Reviews",
    sub: "2 new · reply now",
    subColor: C.muted,
    bg: C.amberMid,
    tab: "reviews",
  },
  {
    icon: "📊",
    title: "Analytics",
    sub: "Full report",
    subColor: C.muted,
    bg: C.blueBg,
    tab: "analytics",
  },
];

function chipStyle(key: string) {
  if (key === "live") return { bg: C.greenBg, color: C.green, label: "● Live" };
  if (key === "review")
    return { bg: C.amberMid, color: C.amberDark, label: "⏳ Review" };
  return { bg: C.blueBg, color: C.blue, label: "+ Add" };
}

export default function HomeScreen({
  onTabChange,
}: {
  onTabChange: (t: string) => void;
}) {
  const user = useAppSelector(selectCurrentUser);
  const { data: listingsData, isLoading: listLoading } = useGetBusinessListingsQuery();
  const { data: bookingsData } = useGetBusinessBookingsQuery();
  const { data: notifData } = useGetNotificationsQuery();
  const [updateStatus] = useUpdateBusinessBookingStatusMutation();

  const listings: any[] = (listingsData?.data?.items ?? []).slice(0, 4).map((l: any) => ({
    id: l.id,
    icon: LISTING_ICON[l.listingType] ?? "📦",
    name: LISTING_LABEL[l.listingType] ?? l.listingType,
    views: l.viewCount ? `${l.viewCount} views` : "0 views",
    statusKey: l.status === "live" ? "live" : l.status === "review" ? "review" : "add",
  }));

  const pendingBookings: any[] = (bookingsData?.data?.items ?? [])
    .filter((b: any) => b.status === "pending")
    .slice(0, 3)
    .map((b: any) => ({
      id: b.id,
      initials: initials(b.traveller?.name ?? "TU"),
      bg: C.greenBg,
      color: C.green,
      name: b.traveller?.name ?? "Traveller",
      detail: `${b.listingTitle} · ${fmtDate(b.checkIn)} · ${b.guests} pax`,
      amount: `₹${b.totalAmount.toLocaleString("en-IN")}`,
    }));

  const health = (listingsData?.data?.items ?? []).slice(0, 3).map((l: any) => ({
    icon: LISTING_ICON[l.listingType] ?? "📦",
    label: LISTING_LABEL[l.listingType] ?? l.listingType,
    score: HEALTH_SCORE[l.listingType] ?? "70",
    color: parseInt(HEALTH_SCORE[l.listingType] ?? "70") >= 80 ? C.green : C.amber,
  }));

  const hasUnreadNotif = (notifData?.data?.unreadCount ?? 0) > 0;
  const businessName = user?.businessName ?? user?.name ?? "My Business";

  if (listLoading) {
    return <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: C.cream }}><ActivityIndicator color={C.amber} /></View>;
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.cream }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View
        style={{
          backgroundColor: C.navy,
          paddingHorizontal: 18,
          paddingTop: 48,
          paddingBottom: 16,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: 12,
          }}
        >
          <View>
            <Text
              style={{
                fontSize: 11,
                color: "rgba(255,255,255,0.5)",
                marginBottom: 2,
              }}
            >
              Good morning,
            </Text>
            <Text
              style={{
                fontSize: 17,
                fontWeight: "700",
                color: "#fff",
                marginBottom: 8,
              }}
            >
              {businessName}
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "rgba(232,160,74,0.15)",
                borderWidth: 1,
                borderColor: "rgba(232,160,74,0.4)",
                borderRadius: 20,
                paddingHorizontal: 10,
                paddingVertical: 3,
                alignSelf: "flex-start",
              }}
            >
              <Text style={{ fontSize: 10, color: C.amber }}>
                ⭐ Standard Plan
              </Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => onTabChange("notifications")}
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: "rgba(255,255,255,0.1)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 15 }}>🔔</Text>
            {hasUnreadNotif && <View
              style={{
                position: "absolute",
                top: 4,
                right: 4,
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: C.red,
                borderWidth: 1.5,
                borderColor: C.navy,
              }}
            />}
          </TouchableOpacity>
        </View>
      </View>

      {/* Upgrade banner */}
      <View
        style={{
          margin: 12,
          backgroundColor: "#253D52",
          borderRadius: 14,
          padding: 12,
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
        }}
      >
        <Text style={{ fontSize: 24 }}>🚀</Text>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 12,
              fontWeight: "600",
              color: "#fff",
              marginBottom: 2,
            }}
          >
            Unlock Premium
          </Text>
          <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.5)" }}>
            Unlimited listings + AI auto-reply + National featured
          </Text>
        </View>
        <TouchableOpacity
          style={{
            backgroundColor: C.amber,
            borderRadius: 8,
            paddingHorizontal: 10,
            paddingVertical: 6,
          }}
          onPress={() => router.push("/(app)/biz/plan")}
        >
          <Text style={{ fontSize: 10, fontWeight: "600", color: "#fff" }}>
            Upgrade
          </Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          paddingHorizontal: 16,
          paddingBottom: 4,
        }}
      >
        {/* {[
          {
            val: "2.4k",
            delta: "↑ 12%",
            label: "Views",
            locked: false,
            dColor: C.green,
          },
          {
            val: "84",
            delta: "↑ 8%",
            label: "Enquiries",
            locked: false,
            dColor: C.green,
          },
          {
            val: "19",
            delta: "🔒 Upgrade",
            label: "Bookings",
            locked: true,
            dColor: C.amber,
          },
        ].map((s) => (
          <View
            key={s.label}
            style={{
              flex: 1,
              backgroundColor: s.locked ? C.cream2 : "#fff",
              borderWidth: 1.5,
              borderColor: C.border,
              borderRadius: 12,
              padding: 10,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: "700",
                color: C.text,
                opacity: s.locked ? 0.3 : 1,
              }}
            >
              {s.val}
            </Text>
            <Text
              style={{
                fontSize: 10,
                fontWeight: "500",
                color: s.dColor,
                marginTop: 1,
              }}
            >
              {s.delta}
            </Text>
            <Text
              style={{
                fontSize: 9,
                color: C.muted,
                textTransform: "uppercase",
                letterSpacing: 0.5,
                marginTop: 2,
              }}
            >
              {s.label}
            </Text>
          </View>
        ))} */}
      </View>

      {/* Listing Health */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: 6,
        }}
      >
        <Text style={{ fontSize: 12, fontWeight: "600", color: C.navy }}>
          AI Listing Health
        </Text>
        <TouchableOpacity onPress={() => onTabChange("analytics")}>
          <Text style={{ fontSize: 11, color: C.amber, fontWeight: "500" }}>
            Details →
          </Text>
        </TouchableOpacity>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          gap: 6,
          paddingBottom: 8,
        }}
      >
        {health.map((h: any) => (
          <View
            key={h.label}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 5,
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 20,
              borderWidth: 1.5,
              borderColor: C.border,
              backgroundColor: "#fff",
            }}
          >
            <Text>{h.icon}</Text>
            <Text style={{ fontSize: 10, fontWeight: "500", color: C.text }}>
              {h.label}
            </Text>
            <Text style={{ fontSize: 10, fontWeight: "700", color: h.color }}>
              {h.score}
            </Text>
          </View>
        ))}
      </ScrollView>

      {/* Active Listings */}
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
          Active Listings
        </Text>
        <TouchableOpacity onPress={() => onTabChange("listings")}>
          <Text style={{ fontSize: 11, color: C.amber, fontWeight: "500" }}>
            Manage →
          </Text>
        </TouchableOpacity>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          gap: 8,
          paddingBottom: 8,
        }}
      >
        {listings.map((l: any) => {
          const s = chipStyle(l.statusKey);
          return (
            <View
              key={l.id}
              style={{
                backgroundColor: "#fff",
                borderWidth: 1.5,
                borderColor: C.border,
                borderRadius: 12,
                padding: 9,
                gap: 5,
                minWidth: 92,
              }}
            >
              <Text style={{ fontSize: 18 }}>{l.icon}</Text>
              <Text style={{ fontSize: 10, fontWeight: "500", color: C.text }}>
                {l.name}
              </Text>
              <Text style={{ fontSize: 9, color: C.muted }}>{l.views}</Text>
              <View
                style={{
                  backgroundColor: s.bg,
                  borderRadius: 20,
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                  alignSelf: "flex-start",
                }}
              >
                <Text
                  style={{ fontSize: 9, color: s.color, fontWeight: "600" }}
                >
                  {s.label}
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Booking Requests */}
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
          Booking Requests
        </Text>
        <TouchableOpacity onPress={() => onTabChange("bookings")}>
          <Text style={{ fontSize: 11, color: C.amber, fontWeight: "500" }}>
            View all →
          </Text>
        </TouchableOpacity>
      </View>
      {pendingBookings.map((b: any) => (
        <View
          key={b.id}
          style={{
            marginHorizontal: 16,
            marginBottom: 8,
            backgroundColor: "#fff",
            borderWidth: 1.5,
            borderColor: C.border,
            borderRadius: 14,
            padding: 12,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 9,
              marginBottom: 10,
            }}
          >
            <View
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: b.bg,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: "600", color: b.color }}>
                {b.initials}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 12, fontWeight: "600", color: C.text }}>
                {b.name}
              </Text>
              <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>
                {b.detail}
              </Text>
            </View>
            <Text style={{ fontSize: 13, fontWeight: "600", color: C.amber }}>
              {b.amount}
            </Text>
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity
              style={{
                flex: 1,
                padding: 8,
                borderRadius: 10,
                backgroundColor: C.greenBg,
                borderWidth: 1,
                borderColor: "#B8E0CF",
                alignItems: "center",
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: "600", color: C.green }}>
                ✓ Approve
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flex: 1,
                padding: 8,
                borderRadius: 10,
                backgroundColor: C.redBg,
                borderWidth: 1,
                borderColor: "#F0B8B4",
                alignItems: "center",
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: "600", color: C.red }}>
                ✕ Decline
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      {/* Quick Actions */}
      <View style={{ paddingHorizontal: 16, paddingBottom: 6 }}>
        <Text
          style={{
            fontSize: 12,
            fontWeight: "600",
            color: C.navy,
            marginBottom: 8,
          }}
        >
          Quick Actions
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {QUICK.map((q) => (
            <TouchableOpacity
              key={q.title}
              onPress={() => onTabChange(q.tab)}
              style={{
                width: "47.5%",
                backgroundColor: "#fff",
                borderWidth: 1.5,
                borderColor: C.border,
                borderRadius: 12,
                padding: 11,
                flexDirection: "row",
                alignItems: "center",
                gap: 9,
              }}
            >
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  backgroundColor: q.bg,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontSize: 16 }}>{q.icon}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{ fontSize: 11, fontWeight: "600", color: C.text }}
                >
                  {q.title}
                </Text>
                <Text style={{ fontSize: 9, color: q.subColor, marginTop: 2 }}>
                  {q.sub}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* AI Tip */}
      <View
        style={{
          marginHorizontal: 16,
          marginBottom: 24,
          backgroundColor: C.amberLight,
          borderLeftWidth: 3,
          borderLeftColor: C.amber,
          borderRadius: 10,
          padding: 12,
          flexDirection: "row",
          gap: 8,
          alignItems: "flex-start",
        }}
      >
        <Text style={{ fontSize: 13 }}>✨</Text>
        <Text
          style={{ fontSize: 10, lineHeight: 15, color: "#8B6A3A", flex: 1 }}
        >
          <Text style={{ fontWeight: "700" }}>AI Tip: </Text>
          Add 4 more photos to your Hotel listing — could increase views by 60%.{" "}
          <Text style={{ color: C.amber, fontWeight: "600" }}>Add now →</Text>
        </Text>
      </View>
    </ScrollView>
  );
}
