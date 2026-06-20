import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { C } from "../dashboard/tokens";

type PrefItem = {
  id: string;
  title: string;
  sub?: string;
  push: boolean;
  email: boolean;
};
type Group = { header: string; icon: string; items: PrefItem[] };

const GROUPS: Group[] = [
  {
    header: "Bookings",
    icon: "📋",
    items: [
      {
        id: "new_booking",
        title: "New Booking Request",
        sub: "When a guest books your listing",
        push: true,
        email: true,
      },
      { id: "confirmed", title: "Booking Confirmed", push: true, email: true },
      { id: "cancelled", title: "Booking Cancelled", push: true, email: false },
      { id: "dispute", title: "Dispute Raised", push: true, email: true },
    ],
  },
  {
    header: "Listings & Documents",
    icon: "🏢",
    items: [
      {
        id: "listing_appr",
        title: "Listing Approved",
        push: true,
        email: true,
      },
      {
        id: "doc_expiry",
        title: "Document Expiring Soon",
        sub: "30 days before expiry",
        push: true,
        email: true,
      },
      { id: "new_review", title: "New Review", push: true, email: false },
    ],
  },
  {
    header: "Payouts & Plan",
    icon: "💸",
    items: [
      { id: "payout", title: "Payout Processed", push: true, email: true },
      {
        id: "renew",
        title: "Subscription Renewing",
        sub: "7 days before renewal",
        push: true,
        email: true,
      },
    ],
  },
];

export default function NotificationPrefsScreen() {
  const router = useRouter();
  const [prefs, setPrefs] = useState<
    Record<string, { push: boolean; email: boolean }>
  >(() => {
    const m: Record<string, { push: boolean; email: boolean }> = {};
    GROUPS.forEach((g) =>
      g.items.forEach((i) => {
        m[i.id] = { push: i.push, email: i.email };
      }),
    );
    return m;
  });

  function toggle(id: string, channel: "push" | "email") {
    setPrefs((p) => ({ ...p, [id]: { ...p[id], [channel]: !p[id][channel] } }));
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.navy }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor={C.navy} />
      <ScrollView
        style={{ flex: 1, backgroundColor: C.cream }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            backgroundColor: C.navy,
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: 18,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={{
                width: 30,
                height: 30,
                borderRadius: 15,
                backgroundColor: "rgba(255,255,255,0.12)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 16, color: "#fff" }}>←</Text>
            </TouchableOpacity>
            <View>
              <Text style={{ fontSize: 17, fontWeight: "700", color: "#fff" }}>
                Notifications
              </Text>
              <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.48)" }}>
                Push & email per event type
              </Text>
            </View>
          </View>
        </View>

        <View
          style={{ paddingHorizontal: 16, paddingBottom: 24, paddingTop: 14 }}
        >
          {/* Column headers */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "flex-end",
              gap: 10,
              paddingBottom: 4,
              borderBottomWidth: 1,
              borderBottomColor: C.border,
              marginBottom: 10,
            }}
          >
            {["Push", "Email"].map((ch) => (
              <Text
                key={ch}
                style={{
                  fontSize: 9,
                  fontWeight: "700",
                  color: C.muted,
                  width: 46,
                  textAlign: "center",
                }}
              >
                {ch}
              </Text>
            ))}
          </View>

          {GROUPS.map((g) => (
            <View
              key={g.header}
              style={{
                backgroundColor: "#fff",
                borderWidth: 1.5,
                borderColor: C.border,
                borderRadius: 12,
                overflow: "hidden",
                marginBottom: 10,
              }}
            >
              <View
                style={{
                  padding: "10px" as any,
                  backgroundColor: C.cream,
                  borderBottomWidth: 1,
                  borderBottomColor: C.border,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                }}
              >
                <Text
                  style={{ fontSize: 11, fontWeight: "600", color: C.navy }}
                >
                  {g.icon} {g.header}
                </Text>
              </View>
              {g.items.map((item) => {
                const p = prefs[item.id];
                return (
                  <View
                    key={item.id}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      paddingHorizontal: 12,
                      paddingVertical: 9,
                      borderBottomWidth: 1,
                      borderBottomColor: C.border,
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 11, color: C.text }}>
                        {item.title}
                      </Text>
                      {item.sub && (
                        <Text style={{ fontSize: 9, color: C.muted }}>
                          {item.sub}
                        </Text>
                      )}
                    </View>
                    <View
                      style={{
                        flexDirection: "row",
                        gap: 10,
                        alignItems: "center",
                      }}
                    >
                      {(["push", "email"] as const).map((ch) => (
                        <TouchableOpacity
                          key={ch}
                          onPress={() => toggle(item.id, ch)}
                          style={{ width: 46, alignItems: "center" }}
                        >
                          <View
                            style={{
                              width: 30,
                              height: 17,
                              borderRadius: 9,
                              backgroundColor: p[ch] ? C.amber : "#D4C9BE",
                              position: "relative",
                            }}
                          >
                            <View
                              style={{
                                width: 13,
                                height: 13,
                                borderRadius: 7,
                                backgroundColor: "#fff",
                                position: "absolute",
                                top: 2,
                                left: p[ch] ? 15 : 2,
                              }}
                            />
                          </View>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                );
              })}
            </View>
          ))}

          <Text
            style={{
              fontSize: 10,
              color: C.muted,
              textAlign: "center",
              paddingVertical: 8,
            }}
          >
            Transactional emails (booking confirmations, payout receipts) cannot
            be disabled.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
