import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useGetBusinessListingsQuery } from "@/store/apiSlice";
import { C } from "../tokens";

const LISTING_ICON: Record<string, string> = {
  hotel: "🏨", trek_guide: "🏕️", adventure_activity: "🪂",
  taxi_driver: "🚕", travel_agent: "✈️", gear_apparel: "🎒", ride_rental: "🏍️",
};
const LISTING_GRADIENT: Record<string, string[]> = {
  hotel: ["#C8E6DA", "#BFD9F2"], trek_guide: ["#C5ECEC", "#C8E6DA"],
  adventure_activity: ["#FDECEA", "#F9CCB5"], taxi_driver: ["#FDF0DC", "#F4EFE8"],
  travel_agent: ["#EDE7F6", "#D1C4E9"], gear_apparel: ["#E8F5E9", "#C8E6C9"],
  ride_rental: ["#E3F2FD", "#BBDEFB"],
};

function mapListing(l: any) {
  const isLive = l.status === "live";
  const isReview = l.status === "review";
  return {
    id: l.id,
    icon: LISTING_ICON[l.listingType] ?? "📦",
    gradient: LISTING_GRADIENT[l.listingType] ?? ["#F5F5F5", "#EEEEEE"],
    name: l.title,
    views: l.viewCount ? String(l.viewCount) : "—",
    chats: "—",
    next: isReview ? "~24h" : "View",
    status: isLive ? "● Live" : isReview ? "⏳ Review" : l.status,
    statusBg: isLive ? C.greenBg : isReview ? C.amberMid : C.cream2,
    statusColor: isLive ? C.green : isReview ? C.amberDark : C.muted,
    action: isLive ? "Pause" : "Edit",
    actionClass: isLive ? "pause" : "normal",
  };
}

const CAL_DAYS = [
  30, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
  22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 1, 2, 3,
];
type DayType = "booked" | "pending" | "today" | "faded" | "normal";
const DAY_TYPES: Record<number, DayType> = {
  0: "faded",
  3: "today",
  14: "booked",
  15: "booked",
  16: "booked",
  17: "booked",
  18: "booked",
  19: "booked",
  20: "booked",
  21: "pending",
  32: "faded",
  33: "faded",
  34: "faded",
};

const BOOKING_ITEMS = [
  {
    initials: "RS",
    bg: C.greenBg,
    color: C.green,
    name: "Rahul Sharma",
    service: "🏕️ Spiti Trek · Beginner Package",
    amount: "₹8,400",
    check: "Jun 14",
    dur: "6 Days",
    pax: "2 pax",
    confirmed: false,
  },
  {
    initials: "AM",
    bg: C.amberMid,
    color: C.amberDark,
    name: "Arjun Mehta",
    service: "🚕 Delhi to Manali · Innova",
    amount: "₹6,500",
    check: "Jun 20",
    dur: "2",
    pax: "4",
    confirmed: true,
  },
];

const FILTER_TABS_LISTING = [
  "All (3)",
  "Live",
  "Review",
  "Most Views",
  "Recently Updated",
];
const BOOKING_TABS = [
  "Pending (5)",
  "Confirmed",
  "Upcoming",
  "Past",
  "📅 Calendar",
];

const CATEGORY_OPTIONS = ["Hotels", "Cab/Taxi", "Trek Guide", "Adventure"];

function OnboardingAccordion({ steps }: { steps: typeof STEPS }) {
  const [expanded, setExpanded] = useState(false);
  const [contentHeight, setContentHeight] = useState(0); // real measured height
  const animHeight = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  // Each step row is ~58px tall; total content height estimate
  const CONTENT_HEIGHT = steps.length * 62;

  function toggle() {
    const toExpand = !expanded;
    setExpanded(toExpand);
    Animated.parallel([
      Animated.timing(animHeight, {
        toValue: toExpand ? contentHeight : 0,
        duration: 260,
        useNativeDriver: false,
      }),
      Animated.timing(rotateAnim, {
        toValue: toExpand ? 1 : 0,
        duration: 260,
        useNativeDriver: true,
      }),
    ]).start();
  }

  const arrowRotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  return (
    <View
      style={{
        marginHorizontal: 16,
        marginBottom: 24,
        backgroundColor: C.amberLight,
        borderWidth: 1.5,
        borderColor: C.border,
        borderRadius: 14,
        overflow: "hidden",
      }}
    >
      {/* ── AccordionTrigger ── */}
      <TouchableOpacity
        onPress={toggle}
        activeOpacity={0.8}
        style={{ padding: 13 }}
      >
        {/* Top row: icon + title + chevron */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 10,
          }}
        >
          <Text style={{ fontSize: 22, marginRight: 11 }}>🚕</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: "700", color: C.navy }}>
              Cab / Taxi Services
            </Text>
            <Text style={{ fontSize: 10, color: C.muted }}>
              Under admin review
            </Text>
          </View>
          {/* Animated chevron */}
          <Animated.Text
            style={{
              fontSize: 12,
              color: C.muted,
              transform: [{ rotate: arrowRotation }],
            }}
          >
            ▼
          </Animated.Text>
        </View>

        {/* Progress row */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 5,
          }}
        >
          <Text style={{ fontSize: 9, color: C.muted }}>3 of 5 steps done</Text>
          <Text style={{ fontSize: 9, color: C.amber, fontWeight: "600" }}>
            60%
          </Text>
        </View>

        {/* Progress bar */}
        <View
          style={{
            backgroundColor: C.border,
            borderRadius: 20,
            height: 6,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: "60%",
              height: "100%",
              borderRadius: 20,
              backgroundColor: C.amber,
            }}
          />
        </View>
      </TouchableOpacity>

      {/* ── AccordionContent ── */}
      <Animated.View style={{ height: animHeight, overflow: "hidden" }}>
        <View
          onLayout={(e) => setContentHeight(e.nativeEvent.layout.height)}
          style={{
            borderTopWidth: 1,
            borderTopColor: C.border,
            paddingTop: 8,
            paddingBottom: 4,
            position: "absolute",
            width: "100%",
          }}
        >
          {steps.map((s, i) => (
            <View
              key={i}
              style={{
                marginHorizontal: 10,
                marginBottom: 7,
                backgroundColor: "#fff",
                borderWidth: 1.5,
                borderColor: s.active ? C.amber : C.border,
                borderRadius: 12,
                padding: 11,
                flexDirection: "row",
                alignItems: "flex-start",
                gap: 11,
              }}
            >
              {/* Step circle */}
              <View
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 12,
                  backgroundColor: s.done
                    ? C.greenBg
                    : s.active
                      ? C.amberMid
                      : C.cream2,
                  borderWidth: 2,
                  borderColor: s.done ? C.green : s.active ? C.amber : C.border,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: "600",
                    color: s.done ? C.green : s.active ? C.amberDark : C.muted,
                  }}
                >
                  {s.done ? "✓" : String(i + 1)}
                </Text>
              </View>

              {/* Step text */}
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "500",
                    color: s.active ? C.amber : C.text,
                    marginBottom: 2,
                  }}
                >
                  {s.name}
                </Text>
                <Text style={{ fontSize: 10, color: C.muted, lineHeight: 14 }}>
                  {s.desc}
                </Text>
              </View>

              {/* Status badge */}
              <View
                style={{
                  backgroundColor: s.done
                    ? C.greenBg
                    : s.active
                      ? C.amberMid
                      : C.cream2,
                  borderRadius: 20,
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                }}
              >
                <Text
                  style={{
                    fontSize: 9,
                    fontWeight: "600",
                    color: s.done ? C.green : s.active ? C.amberDark : C.muted,
                  }}
                >
                  {s.done ? "Done" : s.active ? "In Review" : "Pending"}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </Animated.View>
    </View>
  );
}

// ─── Steps data (moved outside component so accordion can reference it) ───────
const STEPS = [
  {
    name: "Business Details",
    desc: "Name, contact, description added",
    done: true,
    active: false,
  },
  {
    name: "Photos Uploaded",
    desc: "8 of 10 photos uploaded",
    done: true,
    active: false,
  },
  {
    name: "Admin Review",
    desc: "Verification in progress · ~24hrs",
    done: false,
    active: true,
  },
];

export default function ListingsScreen({
  onAddListing,
  onOpenAvailability,
  onOpenPhotos,
}: {
  onAddListing: () => void;
  onOpenAvailability?: () => void;
  onOpenPhotos?: () => void;
}) {
  const [activeTab, setActiveTab] = useState(0);
  const [activeBookingTab, setActiveBookingTab] = useState(0);
  const [mainTab, setMainTab] = useState<"listings" | "bookings">("listings");
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("Hotels");
  const router = useRouter();

  const { data: listingsData } = useGetBusinessListingsQuery();
  const listingCards = (listingsData?.data?.items ?? []).map(mapListing);

  function dayStyle(idx: number) {
    const t = DAY_TYPES[idx] ?? "normal";
    if (t === "booked") return { bg: C.navy, color: "#fff", border: C.navy };
    if (t === "pending")
      return { bg: C.amberMid, color: C.amberDark, border: C.amber };
    if (t === "today") return { bg: "#fff", color: C.text, border: C.amber };
    if (t === "faded")
      return { bg: "#fff", color: C.muted, border: C.border, opacity: 0.3 };
    return { bg: "#fff", color: C.text, border: C.border };
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.cream }}>
      {/* Header */}
      <View
        style={{
          backgroundColor: C.navy,
          paddingTop: 48,
          paddingHorizontal: 16,
          paddingBottom: 0,
          zIndex: 10,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 8,
          }}
        >
          <Text style={{ fontSize: 17, fontWeight: "700", color: "#fff" }}>
            My Listings
          </Text>

          {/* Category Dropdown */}
          <View style={{ position: "relative" }}>
            <TouchableOpacity
              onPress={() => setCategoryDropdownOpen((prev) => !prev)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                backgroundColor: C.cream2,
                borderRadius: 8,
                paddingHorizontal: 10,
                paddingVertical: 5,
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: "600", color: C.navy }}>
                {selectedCategory}
              </Text>
              <Text style={{ fontSize: 9, color: C.muted }}>
                {categoryDropdownOpen ? "▲" : "▼"}
              </Text>
            </TouchableOpacity>

            {categoryDropdownOpen && (
              <View
                style={{
                  position: "absolute",
                  top: 34,
                  right: 0,
                  backgroundColor: "#fff",
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: C.border,
                  minWidth: 130,
                  zIndex: 999,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.12,
                  shadowRadius: 8,
                  elevation: 8,
                  overflow: "hidden",
                }}
              >
                {CATEGORY_OPTIONS.map((option, index) => (
                  <TouchableOpacity
                    key={option}
                    onPress={() => {
                      setSelectedCategory(option);
                      setCategoryDropdownOpen(false);
                    }}
                    style={{
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                      borderBottomWidth:
                        index < CATEGORY_OPTIONS.length - 1 ? 1 : 0,
                      borderBottomColor: C.border,
                      backgroundColor:
                        selectedCategory === option ? C.cream2 : "#fff",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: selectedCategory === option ? "600" : "400",
                        color: selectedCategory === option ? C.navy : C.text,
                      }}
                    >
                      {option}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </View>
      </View>

      {/* Backdrop to close dropdown on outside tap */}
      {categoryDropdownOpen && (
        <Pressable
          onPress={() => setCategoryDropdownOpen(false)}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 9,
          }}
        />
      )}

      {/* Sub tabs */}
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          marginBottom: 8,
          paddingHorizontal: 16,
          paddingVertical: 10,
        }}
      >
        {[
          { k: "listings", label: "📋 Listings" },
          { k: "bookings", label: "📅 Bookings" },
        ].map((t) => (
          <TouchableOpacity
            key={t.k}
            onPress={() => setMainTab(t.k as any)}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 6,
              borderRadius: 20,
              backgroundColor: mainTab === t.k ? C.navy : C.cream2,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                fontWeight: "600",
                color: mainTab === t.k ? C.white : C.muted,
              }}
            >
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {mainTab === "listings" ? (
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          {/* Plan usage */}
          <View
            style={{
              margin: 12,
              marginBottom: 8,
              backgroundColor: C.amberLight,
              borderWidth: 1,
              borderColor: C.border,
              borderRadius: 10,
              padding: 8,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={{ fontSize: 11, color: "#8B6A3A" }}>
              <Text style={{ fontWeight: "700" }}>3 of 5</Text> listings used ·
              Standard Plan
            </Text>
            <TouchableOpacity onPress={() => router.push("/(app)/biz/plan")}>
              <Text style={{ fontSize: 10, color: C.amber, fontWeight: "500" }}>
                Upgrade →
              </Text>
            </TouchableOpacity>
          </View>

          {/* Filter strip */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 12,
              gap: 6,
              paddingBottom: 8,
            }}
          >
            {FILTER_TABS_LISTING.map((t, i) => (
              <TouchableOpacity
                key={t}
                onPress={() => setActiveTab(i)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 5,
                  borderRadius: 20,
                  borderWidth: 1,
                  borderColor: i === activeTab ? C.navy : C.border,
                  backgroundColor: i === activeTab ? C.navy : "#fff",
                }}
              >
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: "500",
                    color: i === activeTab ? "#fff" : C.muted,
                  }}
                >
                  {t}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Grid */}
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 10,
              paddingHorizontal: 16,
              paddingBottom: 10,
            }}
          >
            {/* Add new slot */}
            <TouchableOpacity
              onPress={onAddListing}
              style={{
                width: "47%",
                backgroundColor: C.cream2,
                borderWidth: 1.5,
                borderColor: C.border,
                borderRadius: 14,
                borderStyle: "dashed",
                minHeight: 130,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 24, color: C.amber, marginBottom: 4 }}>
                +
              </Text>
              <Text
                style={{ fontSize: 10, color: C.muted, textAlign: "center" }}
              >
                Add new listing
              </Text>
              <Text style={{ fontSize: 9, color: C.muted }}>
                2 slots remaining
              </Text>
            </TouchableOpacity>

            {listingCards.map((l: any) => (
              <View
                key={l.id}
                style={{
                  width: "47%",
                  backgroundColor: "#fff",
                  borderWidth: 1.5,
                  borderColor: C.border,
                  borderRadius: 14,
                  overflow: "hidden",
                }}
              >
                <View
                  style={{
                    height: 65,
                    backgroundColor: l.gradient[0],
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ fontSize: 28 }}>{l.icon}</Text>
                  <View
                    style={{
                      position: "absolute",
                      top: 6,
                      right: 6,
                      backgroundColor: l.statusBg,
                      borderRadius: 20,
                      paddingHorizontal: 6,
                      paddingVertical: 2,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 8,
                        fontWeight: "600",
                        color: l.statusColor,
                      }}
                    >
                      {l.status}
                    </Text>
                  </View>
                </View>
                <View style={{ padding: 9 }}>
                  <Text
                    numberOfLines={1}
                    style={{
                      fontSize: 11,
                      fontWeight: "600",
                      color: C.text,
                      marginBottom: 4,
                    }}
                  >
                    {l.name}
                  </Text>
                  <View
                    style={{ flexDirection: "row", gap: 6, marginBottom: 5 }}
                  >
                    <Text style={{ fontSize: 9, color: C.muted }}>
                      <Text style={{ color: C.navy, fontWeight: "600" }}>
                        {l.views}
                      </Text>{" "}
                      views
                    </Text>
                    <Text style={{ fontSize: 9, color: C.muted }}>
                      <Text style={{ color: C.navy, fontWeight: "600" }}>
                        {l.chats}
                      </Text>{" "}
                      chats
                    </Text>
                  </View>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Text style={{ fontSize: 9, color: C.muted }}>
                      {l.next}
                    </Text>
                    <TouchableOpacity
                      style={{
                        paddingHorizontal: 8,
                        paddingVertical: 3,
                        borderRadius: 5,
                        borderWidth: 1,
                        borderColor:
                          l.actionClass === "pause" ? C.redBg : C.border,
                        backgroundColor:
                          l.actionClass === "pause" ? C.redBg : C.cream,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 9,
                          color: l.actionClass === "pause" ? C.red : C.muted,
                        }}
                      >
                        {l.action}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}
          </View>

          {/* Hint */}
          <View
            style={{
              marginHorizontal: 16,
              marginBottom: 8,
              backgroundColor: C.blueBg,
              borderRadius: 10,
              padding: 10,
              flexDirection: "row",
              gap: 8,
            }}
          >
            <Text style={{ fontSize: 13 }}>💡</Text>
            <Text style={{ fontSize: 10, color: C.blue, lineHeight: 15 }}>
              Long-press any listing to duplicate it as a draft — great for
              hotel chains adding a second property.
            </Text>
          </View>

          {/* Onboarding Status header row */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 16,
              paddingBottom: 6,
              paddingTop: 4,
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: "600", color: C.navy }}>
              Onboarding Status
            </Text>
            <TouchableOpacity>
              <Text style={{ fontSize: 11, color: C.amber }}>Full view →</Text>
            </TouchableOpacity>
          </View>

          {/* ── Accordion ── */}
          <OnboardingAccordion steps={STEPS} />
        </ScrollView>
      ) : (
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          {/* Revenue pill */}
          <TouchableOpacity
            style={{
              margin: 12,
              backgroundColor: C.navy,
              borderRadius: 12,
              padding: 10,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View>
                <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.5)" }}>
                  Revenue this month
                </Text>
                <Text
                  style={{ fontSize: 16, fontWeight: "700", color: C.amber }}
                >
                  ₹1,24,000
                </Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.4)" }}>
                  Pending
                </Text>
                <Text
                  style={{ fontSize: 13, fontWeight: "600", color: "#fff" }}
                >
                  ₹38,200
                </Text>
              </View>
              <Text
                style={{
                  fontSize: 16,
                  color: "rgba(255,255,255,0.5)",
                  marginLeft: 10,
                }}
              >
                ›
              </Text>
            </View>
          </TouchableOpacity>

          {/* Status strip */}
          <View
            style={{
              flexDirection: "row",
              gap: 7,
              paddingHorizontal: 16,
              marginBottom: 8,
            }}
          >
            {[
              { val: "19", label: "Confirmed", bg: C.greenBg, color: C.green },
              { val: "5", label: "Pending", bg: C.amberLight, color: C.amber },
              { val: "2", label: "Cancelled", bg: C.redBg, color: C.red },
            ].map((s) => (
              <View
                key={s.label}
                style={{
                  flex: 1,
                  backgroundColor: s.bg,
                  borderRadius: 10,
                  padding: 8,
                  alignItems: "center",
                }}
              >
                <Text
                  style={{ fontSize: 14, fontWeight: "600", color: s.color }}
                >
                  {s.val}
                </Text>
                <Text
                  style={{
                    fontSize: 8,
                    color: s.color,
                    textTransform: "uppercase",
                  }}
                >
                  {s.label}
                </Text>
              </View>
            ))}
          </View>

          {/* Booking tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 12,
              gap: 6,
              paddingBottom: 8,
            }}
          >
            {BOOKING_TABS.map((t, i) => (
              <TouchableOpacity
                key={t}
                onPress={() => setActiveBookingTab(i)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 5,
                  borderRadius: 20,
                  borderWidth: 1,
                  borderColor: i === activeBookingTab ? C.navy : C.border,
                  backgroundColor: i === activeBookingTab ? C.navy : "#fff",
                }}
              >
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: "500",
                    color: i === activeBookingTab ? "#fff" : C.muted,
                  }}
                >
                  {t}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Calendar */}
          <View
            style={{
              marginHorizontal: 16,
              marginBottom: 6,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: "700", color: C.navy }}>
              July 2025
            </Text>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {["‹", "›"].map((a) => (
                <TouchableOpacity
                  key={a}
                  style={{
                    width: 24,
                    height: 24,
                    backgroundColor: C.cream2,
                    borderRadius: 12,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ fontSize: 11, color: C.text }}>{a}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View
            style={{
              flexDirection: "row",
              paddingHorizontal: 16,
              gap: 2,
              marginBottom: 4,
            }}
          >
            {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
              <View key={i} style={{ flex: 1, alignItems: "center" }}>
                <Text
                  style={{ fontSize: 9, color: C.muted, fontWeight: "600" }}
                >
                  {d}
                </Text>
              </View>
            ))}
          </View>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              paddingHorizontal: 16,
              gap: 2,
              marginBottom: 8,
            }}
          >
            {CAL_DAYS.map((day, idx) => {
              const s = dayStyle(idx);
              return (
                <View
                  key={idx}
                  style={{
                    width: "13.5%",
                    minHeight: 34,
                    borderRadius: 6,
                    borderWidth: 1,
                    borderColor: s.border,
                    backgroundColor: s.bg,
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: (s as any).opacity ?? 1,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 9,
                      color: s.color,
                      fontWeight: idx === 3 ? "700" : "400",
                    }}
                  >
                    {day}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Legend */}
          <View
            style={{
              flexDirection: "row",
              gap: 10,
              paddingHorizontal: 16,
              marginBottom: 10,
            }}
          >
            {[
              { color: C.navy, label: "Booked" },
              { color: C.amberMid, label: "Pending" },
            ].map((l) => (
              <View
                key={l.label}
                style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
              >
                <View
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 2,
                    backgroundColor: l.color,
                  }}
                />
                <Text style={{ fontSize: 9, color: C.muted }}>{l.label}</Text>
              </View>
            ))}
          </View>

          {/* Booking items */}
          {BOOKING_ITEMS.map((b, i) => (
            <View
              key={i}
              style={{
                marginHorizontal: 16,
                marginBottom: 8,
                backgroundColor: "#fff",
                borderWidth: 1.5,
                borderColor: C.border,
                borderRadius: 14,
                overflow: "hidden",
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 9,
                  padding: 11,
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
                  <Text
                    style={{ fontSize: 12, fontWeight: "600", color: b.color }}
                  >
                    {b.initials}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ fontSize: 12, fontWeight: "600", color: C.text }}
                  >
                    {b.name}
                  </Text>
                  <Text style={{ fontSize: 10, color: C.muted }}>
                    {b.service}
                  </Text>
                </View>
                <Text
                  style={{ fontSize: 13, fontWeight: "600", color: C.amber }}
                >
                  {b.amount}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: "row",
                  borderTopWidth: 1,
                  borderTopColor: C.border,
                }}
              >
                {[
                  { label: "Check-in", val: b.check },
                  { label: "Duration", val: b.dur },
                  { label: "Guests", val: b.pax },
                ].map((d, j) => (
                  <View
                    key={j}
                    style={{
                      flex: 1,
                      padding: 7,
                      alignItems: "center",
                      borderRightWidth: j < 2 ? 1 : 0,
                      borderRightColor: C.border,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 8,
                        color: C.muted,
                        textTransform: "uppercase",
                        marginBottom: 2,
                      }}
                    >
                      {d.label}
                    </Text>
                    <Text
                      style={{ fontSize: 10, fontWeight: "500", color: C.text }}
                    >
                      {d.val}
                    </Text>
                  </View>
                ))}
              </View>
              {b.confirmed ? (
                <View
                  style={{
                    backgroundColor: C.greenBg,
                    padding: 8,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    borderTopWidth: 1,
                    borderTopColor: C.border,
                  }}
                >
                  <Text
                    style={{ fontSize: 10, color: C.green, fontWeight: "600" }}
                  >
                    ✓ Confirmed & Paid
                  </Text>
                  <TouchableOpacity>
                    <Text style={{ fontSize: 10, color: C.muted }}>
                      Details →
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View
                  style={{
                    flexDirection: "row",
                    borderTopWidth: 1,
                    borderTopColor: C.border,
                  }}
                >
                  <TouchableOpacity
                    style={{
                      flex: 1,
                      padding: 9,
                      alignItems: "center",
                      borderRightWidth: 1,
                      borderRightColor: C.border,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "600",
                        color: C.green,
                      }}
                    >
                      ✓ Confirm
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{
                      flex: 1,
                      padding: 9,
                      alignItems: "center",
                      borderRightWidth: 1,
                      borderRightColor: C.border,
                    }}
                  >
                    <Text
                      style={{ fontSize: 11, fontWeight: "600", color: C.red }}
                    >
                      ✕ Reject
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{ flex: 1, padding: 9, alignItems: "center" }}
                  >
                    <Text
                      style={{ fontSize: 11, fontWeight: "600", color: C.navy }}
                    >
                      💬 Chat
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))}
          <View style={{ height: 24 }} />
        </ScrollView>
      )}
    </View>
  );
}
