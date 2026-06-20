import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { C } from "../tokens";

const NOTIFS = [
  {
    id: "n1",
    icon: "⭐",
    bg: C.amberMid,
    title: "New Review – Hotel Listing",
    desc: 'Arjun M. rated your hotel 5 stars · "Amazing stay, super clean!"',
    stars: "★★★★★",
    time: "2 min ago",
    action: "Reply to review →",
    unread: true,
  },
  {
    id: "n2",
    icon: "📋",
    bg: C.greenBg,
    title: "New Booking Request",
    desc: "Rahul Sharma · Spiti Trek · Jun 14–20 · ₹8,400",
    time: "18 min ago",
    action: "Approve or Decline →",
    unread: true,
  },
  {
    id: "n3",
    icon: "💬",
    bg: C.blueBg,
    title: "New Enquiry – Hotel",
    desc: "Priya Kapoor sent a message about your Hotel listing",
    time: "1 hour ago",
    action: "Reply now →",
    unread: true,
  },
  {
    id: "n4",
    icon: "✅",
    bg: C.greenBg,
    title: "Cab Listing Approved",
    desc: "Your Cab/Taxi listing is now live and discoverable to travellers.",
    time: "Yesterday, 11:00 AM",
    action: "View live listing →",
    unread: false,
  },
  {
    id: "n5",
    icon: "💳",
    bg: C.redBg,
    title: "Subscription Renewing Soon",
    desc: "Your Standard plan renews in 7 days on Aug 1 · ₹799/month",
    time: "Yesterday, 9:00 AM",
    action: "Manage subscription →",
    unread: false,
  },
  {
    id: "n6",
    icon: "📄",
    bg: C.amberMid,
    title: "Document Expiring Soon",
    desc: "Your Fire Safety Certificate expires in 28 days. Upload renewal now.",
    time: "Yesterday, 8:30 AM",
    action: "Upload renewal →",
    unread: false,
  },
  {
    id: "n7",
    icon: "💡",
    bg: C.tealBg,
    title: "AI Listing Tip",
    desc: "Adding 4 more photos to your Hotel listing could increase views by 60%.",
    time: "2 days ago",
    action: "Add photos →",
    unread: false,
  },
];

const FILTER_TABS = ["All", "Reviews ⭐", "Bookings", "System"];

export default function NotificationsScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: C.cream }}>
      {/* Header */}
      <View
        style={{
          backgroundColor: "#fff",
          paddingTop: 12,
          paddingHorizontal: 16,
          paddingBottom: 8,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "flex-end",
            alignItems: "center",
            marginBottom: 8,
          }}
        >
          <TouchableOpacity>
            <Text style={{ fontSize: 11, color: C.amber, fontWeight: "500" }}>
              Mark all read
            </Text>
          </TouchableOpacity>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 6 }}
        >
          {FILTER_TABS.map((t, i) => (
            <TouchableOpacity
              key={t}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 5,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: i === 0 ? C.navy : C.border,
                backgroundColor: i === 0 ? C.navy : "#fff",
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: "500",
                  color: i === 0 ? "#fff" : C.muted,
                }}
              >
                {t}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        <View
          style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 }}
        >
          <Text
            style={{
              fontSize: 10,
              fontWeight: "600",
              color: C.muted,
              textTransform: "uppercase",
              letterSpacing: 0.7,
            }}
          >
            Today
          </Text>
        </View>
        {NOTIFS.slice(0, 3).map((n) => (
          <TouchableOpacity
            key={n.id}
            style={{
              marginHorizontal: 16,
              marginBottom: 7,
              backgroundColor: n.unread ? C.amberLight : "#fff",
              borderWidth: 1.5,
              borderColor: n.unread ? "rgba(232,160,74,0.3)" : C.border,
              borderRadius: 12,
              padding: 11,
              flexDirection: "row",
              gap: 9,
              alignItems: "flex-start",
            }}
          >
            <View
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                backgroundColor: n.bg,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 17 }}>{n.icon}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "600",
                  color: C.text,
                  marginBottom: 2,
                }}
              >
                {n.title}
              </Text>
              <Text
                style={{
                  fontSize: 10,
                  color: C.muted,
                  lineHeight: 14,
                  marginBottom: n.stars ? 2 : 0,
                }}
              >
                {n.desc}
              </Text>
              {n.stars && (
                <Text style={{ color: "#F4B942", fontSize: 12, marginTop: 2 }}>
                  {n.stars}
                </Text>
              )}
              <Text style={{ fontSize: 9, color: C.muted, marginTop: 3 }}>
                {n.time}
              </Text>
              <Text
                style={{
                  fontSize: 10,
                  color: C.amber,
                  fontWeight: "500",
                  marginTop: 3,
                }}
              >
                {n.action}
              </Text>
            </View>
          </TouchableOpacity>
        ))}

        <View
          style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 }}
        >
          <Text
            style={{
              fontSize: 10,
              fontWeight: "600",
              color: C.muted,
              textTransform: "uppercase",
              letterSpacing: 0.7,
            }}
          >
            Yesterday
          </Text>
        </View>
        {NOTIFS.slice(3).map((n) => (
          <TouchableOpacity
            key={n.id}
            style={{
              marginHorizontal: 16,
              marginBottom: 7,
              backgroundColor: "#fff",
              borderWidth: 1.5,
              borderColor: C.border,
              borderRadius: 12,
              padding: 11,
              flexDirection: "row",
              gap: 9,
              alignItems: "flex-start",
            }}
          >
            <View
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                backgroundColor: n.bg,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 17 }}>{n.icon}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "600",
                  color: C.text,
                  marginBottom: 2,
                }}
              >
                {n.title}
              </Text>
              <Text style={{ fontSize: 10, color: C.muted, lineHeight: 14 }}>
                {n.desc}
              </Text>
              <Text style={{ fontSize: 9, color: C.muted, marginTop: 3 }}>
                {n.time}
              </Text>
              <Text
                style={{
                  fontSize: 10,
                  color: C.amber,
                  fontWeight: "500",
                  marginTop: 3,
                }}
              >
                {n.action}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}
