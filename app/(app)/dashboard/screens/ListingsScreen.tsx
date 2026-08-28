import CachedImage from "@/components/CachedImage";
import { GlassCard } from "@/components/ui/GlassCard";
import { GradientHeader } from "@/components/ui/GradientHeader";
import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import {
  useGetBusinessBookingsQuery,
  useGetBusinessListingsQuery,
  useUpdateBusinessBookingStatusMutation,
  useUpdateListingMutation,
} from "@/store/apiSlice";
import { font, headerGradient, motion, Palette, radius, space, useTheme } from "@/theme";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const LISTING_TYPE_ICON: Record<string, IconName> = {
  hotel: "hotel", trek_guide: "trek_guide", adventure_activity: "adventure_activity",
  taxi_driver: "taxi_driver", travel_agent: "travel_agent", gear_apparel: "gear_apparel", ride_rental: "ride_rental",
};

function mapListing(l: any) {
  const isLive = l.status === "live";
  const isReview = l.status === "review";
  const images: string[] = Array.isArray(l.images) ? l.images : [];
  return {
    id: l.id,
    listingType: l.listingType,
    viewCount: Number(l.viewCount ?? 0),
    updatedAt: new Date(l.updatedAt ?? l.createdAt ?? 0).getTime(),
    icon: LISTING_TYPE_ICON[l.listingType] ?? ("listings" as IconName),
    coverImage: images[0] ?? null,
    name: l.title,
    views: l.viewCount ? String(l.viewCount) : "—",
    chats: "—",
    next: isReview ? "~24h" : "View",
    statusKey: isLive ? "live" : isReview ? "review" : "other",
    statusLabel: isLive ? "● Live" : isReview ? "⏳ Review" : l.status,
    action: isLive ? "Pause" : "Edit",
    actionClass: isLive ? "pause" : "normal",
  };
}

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

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}
function daysBetween(a: string, b: string) {
  return Math.max(1, Math.ceil((new Date(b).getTime() - new Date(a).getTime()) / 86400000));
}
function inits(name: string) {
  return name.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);
}
function mapBookingItem(b: any) {
  const days = daysBetween(b.checkIn, b.checkOut);
  return {
    id: b.id,
    initials: inits(b.traveller?.name ?? "TU"),
    name: b.traveller?.name ?? "Traveller",
    typeIcon: LISTING_TYPE_ICON[b.listingType] ?? ("travel_agent" as IconName),
    service: b.listingTitle,
    amount: `₹${b.totalAmount.toLocaleString("en-IN")}`,
    check: fmtDate(b.checkIn),
    dur: `${days} Day${days > 1 ? "s" : ""}`,
    pax: `${b.guests} pax`,
    status: b.status,
  };
}

/** All seven listing types the business can publish, plus an unfiltered view.
 *  `type` matches the API's `listingType`; null means "don't filter". */
const CATEGORY_OPTIONS: { label: string; type: string | null; icon: IconName }[] = [
  { label: "All", type: null, icon: "listings" },
  { label: "Hotels & Homestays", type: "hotel", icon: "hotel" },
  { label: "Travel Agents", type: "travel_agent", icon: "travel_agent" },
  { label: "Trek Guides", type: "trek_guide", icon: "trek_guide" },
  { label: "Adventure", type: "adventure_activity", icon: "adventure_activity" },
  { label: "Cab / Taxi", type: "taxi_driver", icon: "taxi_driver" },
  { label: "Ride Rentals", type: "ride_rental", icon: "ride_rental" },
  { label: "Gear & Apparel", type: "gear_apparel", icon: "gear_apparel" },
];

function OnboardingAccordion({ steps, t }: { steps: typeof STEPS; t: Palette }) {
  const [expanded, setExpanded] = useState(false);
  const [contentHeight, setContentHeight] = useState(0); // real measured height
  const animHeight = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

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
    <GlassCard
      padded={false}
      style={{
        marginHorizontal: space.lg,
        marginBottom: 24,
        borderLeftWidth: 3,
        borderLeftColor: t.warm,
        overflow: "hidden",
      }}
    >
      {/* ── AccordionTrigger ── */}
      <TouchableOpacity onPress={toggle} activeOpacity={0.8} style={{ padding: 13 }}>
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10 }}>
          <View
            style={{
              width: 34, height: 34, borderRadius: radius.sm,
              backgroundColor: t.warmDim, alignItems: "center",
              justifyContent: "center", marginRight: 11,
            }}
          >
            <Icon name="taxi_driver" size={18} color={t.warm} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontFamily: font.displaySemi, color: t.text }}>
              Cab / Taxi Services
            </Text>
            <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>
              Under admin review
            </Text>
          </View>
          <Animated.View style={{ transform: [{ rotate: arrowRotation }] }}>
            <Icon name="caretDown" size={13} color={t.muted} weight="bold" />
          </Animated.View>
        </View>

        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 5 }}>
          <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.muted }}>
            3 of 5 steps done
          </Text>
          <Text style={{ fontSize: 9, fontFamily: font.bodyBold, color: t.warm }}>60%</Text>
        </View>

        <View style={{ backgroundColor: t.line, borderRadius: radius.pill, height: 6, overflow: "hidden" }}>
          <View
            style={{
              width: "60%", height: "100%", borderRadius: radius.pill,
              backgroundColor: t.warm,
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
            borderTopColor: t.lineSoft,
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
                backgroundColor: t.surface,
                borderWidth: 1.5,
                borderColor: s.active ? t.warm : t.line,
                borderRadius: radius.md,
                padding: 11,
                flexDirection: "row",
                alignItems: "flex-start",
                gap: 11,
              }}
            >
              <View
                style={{
                  width: 24, height: 24, borderRadius: 12,
                  backgroundColor: s.done ? t.okDim : s.active ? t.warmDim : t.glass,
                  borderWidth: 2,
                  borderColor: s.done ? t.ok : s.active ? t.warm : t.line,
                  alignItems: "center", justifyContent: "center",
                }}
              >
                {s.done ? (
                  <Icon name="check" size={10} color={t.ok} weight="bold" />
                ) : (
                  <Text
                    style={{
                      fontSize: 10, fontFamily: font.bodyBold,
                      color: s.active ? t.warm : t.muted,
                    }}
                  >
                    {String(i + 1)}
                  </Text>
                )}
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 12, fontFamily: font.bodySemi,
                    color: s.active ? t.warm : t.text, marginBottom: 2,
                  }}
                >
                  {s.name}
                </Text>
                <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted, lineHeight: 14 }}>
                  {s.desc}
                </Text>
              </View>

              <View
                style={{
                  backgroundColor: s.done ? t.okDim : s.active ? t.warmDim : t.glass,
                  borderRadius: radius.pill,
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                }}
              >
                <Text
                  style={{
                    fontSize: 9, fontFamily: font.bodyBold,
                    color: s.done ? t.ok : s.active ? t.warm : t.muted,
                  }}
                >
                  {s.done ? "Done" : s.active ? "In Review" : "Pending"}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </Animated.View>
    </GlassCard>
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
  const { t } = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const [activeBookingTab, setActiveBookingTab] = useState(0);
  const [mainTab, setMainTab] = useState<"listings" | "bookings">("listings");
  const [currentDate, setCurrentDate] = useState(new Date());
  const monthName = currentDate.toLocaleString("en-US", { month: "long" });
  const year = currentDate.getFullYear();
  const changeMonth = (delta: number) => {
    setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() + delta, 1));
  };
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  /** Measured header height — the category menu is rendered at the screen root
   *  and anchored just below the header (see the overlay near the bottom). */
  const [headerH, setHeaderH] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [pausingId, setPausingId] = useState<string | null>(null);
  const [updatingBookingId, setUpdatingBookingId] = useState<string | null>(null);
  const router = useRouter();

  const { data: listingsData } = useGetBusinessListingsQuery();
  const [updateListing] = useUpdateListingMutation();
  const { data: bookingsData } = useGetBusinessBookingsQuery();
  const [updateStatus] = useUpdateBusinessBookingStatusMutation();

  const listingCards = (listingsData?.data?.items ?? []).map(mapListing);

  // ── Filter pipeline: category (header menu) → status/sort (strip) ──
  const activeCategory =
    CATEGORY_OPTIONS.find((o) => o.label === selectedCategory) ?? CATEGORY_OPTIONS[0];
  const byCategory = activeCategory.type
    ? listingCards.filter((l: any) => l.listingType === activeCategory.type)
    : listingCards;

  const visibleListings = (() => {
    if (activeTab === 1) return byCategory.filter((l: any) => l.statusKey === "live");
    if (activeTab === 2) return byCategory.filter((l: any) => l.statusKey === "review");
    if (activeTab === 3) return [...byCategory].sort((a: any, b: any) => b.viewCount - a.viewCount);
    if (activeTab === 4) return [...byCategory].sort((a: any, b: any) => b.updatedAt - a.updatedAt);
    return byCategory;
  })();

  const listingFilters = [
    `All (${byCategory.length})`,
    "Live",
    "Review",
    "Most Views",
    "Recently Updated",
  ];

  const allBookings = (bookingsData?.data?.items ?? []).map(mapBookingItem);
  const pendingCount = allBookings.filter((b: any) => b.status === "pending").length;
  const filteredBookings = allBookings.filter((b: any) => {
    if (activeBookingTab === 0) return b.status === "pending";
    if (activeBookingTab === 1) return b.status === "confirmed";
    if (activeBookingTab === 2) return b.status === "confirmed" || b.status === "pending";
    if (activeBookingTab === 3) return b.status === "completed" || b.status === "cancelled";
    return true;
  });

  async function handlePauseListing(id: string) {
    setPausingId(id);
    try {
      await updateListing({ id, body: { status: "paused" } }).unwrap();
    } catch {
      Alert.alert("Error", "Failed to pause listing. Please try again.");
    } finally {
      setPausingId(null);
    }
  }

  async function handleBookingStatus(id: string, status: string) {
    setUpdatingBookingId(id + status);
    try {
      await updateStatus({ id, status }).unwrap();
    } catch {
      Alert.alert("Error", "Failed to update booking. Please try again.");
    } finally {
      setUpdatingBookingId(null);
    }
  }

  function dayStyle(type?: string) {
    if (type === "booked") return { bg: t.accent, color: t.onAccent, border: t.accent };
    if (type === "pending") return { bg: t.warmDim, color: t.warm, border: t.warm };
    if (type === "today") return { bg: t.surface, color: t.text, border: t.accent };
    if (type === "faded") return { bg: t.surface, color: t.muted, border: t.line, opacity: 0.35 };
    return { bg: t.surface, color: t.text, border: t.line };
  }

  const chipColors = (key: string) => {
    if (key === "live") return { bg: t.okDim, color: t.ok };
    if (key === "review") return { bg: t.warmDim, color: t.warm };
    return { bg: t.glass, color: t.muted };
  };

  const sectionLabel = {
    fontSize: 11,
    fontFamily: font.bodyBold,
    letterSpacing: 1.4,
    textTransform: "uppercase" as const,
    color: t.heading,
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.ground }}>
      {/* ── Header ── */}
      <View
        style={{ zIndex: 10 }}
        onLayout={(e) => setHeaderH(e.nativeEvent.layout.height)}
      >
        <GradientHeader safeTop={false}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 17, fontFamily: font.display, color: headerGradient.text }}>
              My Listings
            </Text>

            {/* Category filter trigger. The menu itself is NOT nested here —
                GradientHeader needs overflow:hidden to clip its glows, which
                also clipped the open menu at the band's bottom edge. */}
            <TouchableOpacity
              onPress={() => setCategoryDropdownOpen((prev) => !prev)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 5,
                backgroundColor: "rgba(151,178,255,0.14)",
                borderRadius: radius.sm,
                paddingHorizontal: 10,
                paddingVertical: 5,
              }}
            >
              <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: "#4FD9E8" }}>
                {selectedCategory}
              </Text>
              <Icon
                name={categoryDropdownOpen ? "caretUp" : "caretDown"}
                size={11}
                color="#4FD9E8"
                weight="bold"
              />
            </TouchableOpacity>
          </View>
        </GradientHeader>
      </View>

      {/* ── Category menu — rendered at the screen root so nothing clips it ── */}
      {categoryDropdownOpen && (
        <>
          <Pressable
            onPress={() => setCategoryDropdownOpen(false)}
            style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 40 }}
          />
          <View
            style={{
              position: "absolute",
              top: headerH - 6,
              right: space.lg,
              zIndex: 50,
              backgroundColor: t.surface,
              borderRadius: radius.md,
              borderWidth: 1,
              borderColor: t.line,
              minWidth: 150,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.18,
              shadowRadius: 8,
              elevation: 8,
              overflow: "hidden",
            }}
          >
            {CATEGORY_OPTIONS.map((option, index) => {
              const active = selectedCategory === option.label;
              const count =
                option.type === null
                  ? listingCards.length
                  : listingCards.filter((l: any) => l.listingType === option.type).length;
              return (
                <TouchableOpacity
                  key={option.label}
                  onPress={() => {
                    setSelectedCategory(option.label);
                    setCategoryDropdownOpen(false);
                  }}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 9,
                    paddingHorizontal: 13,
                    paddingVertical: 10,
                    borderBottomWidth: index < CATEGORY_OPTIONS.length - 1 ? 1 : 0,
                    borderBottomColor: t.lineSoft,
                    backgroundColor: active ? t.accentDim : t.surface,
                  }}
                >
                  <Icon
                    name={option.icon}
                    size={15}
                    color={active ? t.accent : t.muted}
                    weight={active ? "fill" : "duotone"}
                  />
                  <Text
                    style={{
                      flex: 1,
                      fontSize: 12,
                      fontFamily: active ? font.bodyBold : font.bodyMedium,
                      color: active ? t.accent : t.text,
                    }}
                  >
                    {option.label}
                  </Text>
                  <Text
                    style={{
                      fontSize: 10,
                      fontFamily: font.bodySemi,
                      color: t.faint,
                      fontVariant: ["tabular-nums"],
                    }}
                  >
                    {count}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </>
      )}

      {/* ── Sub tabs ── */}
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          marginBottom: 8,
          paddingHorizontal: space.lg,
          paddingVertical: 10,
        }}
      >
        {([
          { k: "listings", label: "Listings", icon: "listings" as IconName },
          { k: "bookings", label: "Bookings", icon: "calendar" as IconName },
        ]).map((tab) => (
          <PressableScale
            key={tab.k}
            haptic={false}
            onPress={() => setMainTab(tab.k as any)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 5,
              paddingHorizontal: 14,
              paddingVertical: 6,
              borderRadius: radius.pill,
              backgroundColor: mainTab === tab.k ? t.accent : t.surface,
              borderWidth: 1,
              borderColor: mainTab === tab.k ? t.accent : t.line,
            }}
          >
            <Icon
              name={tab.icon}
              size={13}
              color={mainTab === tab.k ? t.onAccent : t.muted}
              weight={mainTab === tab.k ? "fill" : "duotone"}
            />
            <Text
              style={{
                fontSize: 11,
                fontFamily: font.bodyBold,
                color: mainTab === tab.k ? t.onAccent : t.muted,
              }}
            >
              {tab.label}
            </Text>
          </PressableScale>
        ))}
      </View>

      {mainTab === "listings" ? (
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          {/* Plan usage */}
          <Reveal>
            <GlassCard
              padded={false}
              style={{
                margin: 12,
                marginBottom: 8,
                padding: 8,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                borderLeftWidth: 3,
                borderLeftColor: t.warm,
              }}
            >
              <Text style={{ fontSize: 11, fontFamily: font.bodyMedium, color: t.muted }}>
                <Text style={{ fontFamily: font.bodyBold, color: t.text }}>3 of 5</Text> listings used ·
                Standard Plan
              </Text>
              <TouchableOpacity onPress={() => router.push("/(app)/biz/plan")}>
                <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: t.warm }}>
                  Upgrade →
                </Text>
              </TouchableOpacity>
            </GlassCard>
          </Reveal>

          {/* Filter strip */}
          <Reveal delay={motion.stagger * 0.5}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 12, gap: 6, paddingBottom: 8 }}
            >
              {listingFilters.map((f, i) => (
                <TouchableOpacity
                  key={f}
                  onPress={() => setActiveTab(i)}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 5,
                    borderRadius: radius.pill,
                    borderWidth: 1,
                    borderColor: i === activeTab ? t.accent : t.line,
                    backgroundColor: i === activeTab ? t.accent : t.surface,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 10,
                      fontFamily: font.bodySemi,
                      color: i === activeTab ? t.onAccent : t.muted,
                    }}
                  >
                    {f}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Reveal>

          {/* ── Grid ── */}
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: 10,
              paddingHorizontal: space.lg,
              paddingBottom: 10,
            }}
          >
            {/* Add new slot */}
            <Reveal delay={motion.stagger} style={{ width: "47%" }}>
              <PressableScale
                onPress={onAddListing}
                style={{
                  backgroundColor: t.accentDim,
                  borderWidth: 1.5,
                  borderColor: t.accent,
                  borderRadius: radius.lg,
                  borderStyle: "dashed",
                  minHeight: 130,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name="add" size={26} color={t.accent} />
                <Text
                  style={{
                    fontSize: 10, fontFamily: font.bodySemi, color: t.text,
                    textAlign: "center", marginTop: 6,
                  }}
                >
                  Add new listing
                </Text>
                <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.muted }}>
                  2 slots remaining
                </Text>
              </PressableScale>
            </Reveal>

            {visibleListings.map((l: any, i: number) => {
              const chip = chipColors(l.statusKey);
              return (
                <Reveal
                  key={l.id}
                  delay={motion.stagger * (1 + i * 0.5)}
                  style={{ width: "47%" }}
                >
                  <GlassCard padded={false} style={{ overflow: "hidden" }}>
                    <View
                      style={{
                        height: 65,
                        backgroundColor: t.imagePlaceholder,
                        alignItems: "center",
                        justifyContent: "center",
                        overflow: "hidden",
                      }}
                    >
                      {l.coverImage ? (
                        <CachedImage
                          uri={l.coverImage}
                          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }}
                        />
                      ) : (
                        <Icon name={l.icon} size={28} color={t.accent} />
                      )}
                      <View
                        style={{
                          position: "absolute",
                          top: 6,
                          right: 6,
                          backgroundColor: chip.bg,
                          borderRadius: radius.pill,
                          paddingHorizontal: 6,
                          paddingVertical: 2,
                        }}
                      >
                        <Text style={{ fontSize: 8, fontFamily: font.bodyBold, color: chip.color }}>
                          {l.statusLabel}
                        </Text>
                      </View>
                    </View>
                    <View style={{ padding: 9 }}>
                      <Text
                        numberOfLines={1}
                        style={{ fontSize: 11, fontFamily: font.bodySemi, color: t.text, marginBottom: 4 }}
                      >
                        {l.name}
                      </Text>
                      <View style={{ flexDirection: "row", gap: 6, marginBottom: 5 }}>
                        <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.muted }}>
                          <Text style={{ color: t.accent, fontFamily: font.bodyBold }}>{l.views}</Text>{" "}
                          views
                        </Text>
                        <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.muted }}>
                          <Text style={{ color: t.accent, fontFamily: font.bodyBold }}>{l.chats}</Text>{" "}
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
                        <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.faint }}>
                          {l.next}
                        </Text>
                        <TouchableOpacity
                          onPress={() =>
                            l.actionClass === "pause"
                              ? handlePauseListing(l.id)
                              : router.push({ pathname: "/(app)/biz/listing-edit" as any, params: { id: l.id } })
                          }
                          disabled={pausingId === l.id}
                          style={{
                            paddingHorizontal: 8,
                            paddingVertical: 3,
                            borderRadius: 5,
                            borderWidth: 1,
                            borderColor: l.actionClass === "pause" ? t.bad : t.line,
                            backgroundColor: l.actionClass === "pause" ? t.badDim : t.glass,
                          }}
                        >
                          {pausingId === l.id ? (
                            <ActivityIndicator size="small" color={t.bad} />
                          ) : (
                            <Text
                              style={{
                                fontSize: 9,
                                fontFamily: font.bodySemi,
                                color: l.actionClass === "pause" ? t.bad : t.muted,
                              }}
                            >
                              {l.action}
                            </Text>
                          )}
                        </TouchableOpacity>
                      </View>
                    </View>
                  </GlassCard>
                </Reveal>
              );
            })}
          </View>

          {/* Nothing matches the active filters */}
          {visibleListings.length === 0 && (
            <GlassCard
              style={{
                marginHorizontal: space.lg,
                marginBottom: 10,
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
              }}
            >
              <Icon name={activeCategory.icon} size={18} color={t.muted} />
              <Text
                style={{
                  flex: 1,
                  fontSize: 10.5,
                  lineHeight: 15,
                  fontFamily: font.bodyMedium,
                  color: t.muted,
                }}
              >
                {listingCards.length === 0
                  ? "You have not published a listing yet."
                  : `No ${activeCategory.label === "All" ? "" : activeCategory.label + " "}listings match this filter.`}
              </Text>
              {listingCards.length > 0 && (
                <PressableScale
                  haptic={false}
                  onPress={() => {
                    setSelectedCategory("All");
                    setActiveTab(0);
                  }}
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: radius.pill,
                    backgroundColor: t.accentDim,
                  }}
                >
                  <Text style={{ fontSize: 10.5, fontFamily: font.bodyBold, color: t.heading }}>
                    Clear filters
                  </Text>
                </PressableScale>
              )}
            </GlassCard>
          )}

          {/* Hint */}
          <Reveal delay={motion.stagger * 2}>
            <GlassCard
              padded={false}
              style={{
                marginHorizontal: space.lg,
                marginBottom: 8,
                padding: 10,
                flexDirection: "row",
                gap: 8,
                borderLeftWidth: 3,
                borderLeftColor: t.accent,
              }}
            >
              <Icon name="sparkle" size={14} color={t.accent} weight="fill" />
              <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted, lineHeight: 15, flex: 1 }}>
                Long-press any listing to duplicate it as a draft — great for
                hotel chains adding a second property.
              </Text>
            </GlassCard>
          </Reveal>

          {/* Onboarding Status header row */}
          <Reveal delay={motion.stagger * 2.5}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingHorizontal: space.lg,
                paddingBottom: 6,
                paddingTop: 4,
              }}
            >
              <Text style={sectionLabel}>Onboarding Status</Text>
              <TouchableOpacity>
                <Text style={{ fontSize: 11, fontFamily: font.bodySemi, color: t.muted }}>
                  Full view →
                </Text>
              </TouchableOpacity>
            </View>

            {/* ── Accordion ── */}
            <OnboardingAccordion steps={STEPS} t={t} />
          </Reveal>
        </ScrollView>
      ) : (
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          {/* Revenue pill — slate-dark like the header, in both modes */}
          <Reveal>
            <TouchableOpacity
              style={{
                margin: 12,
                backgroundColor: "#121A2E",
                borderWidth: 1,
                borderColor: "rgba(151,178,255,0.14)",
                borderRadius: radius.md,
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
                  <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: "#8EA0BE" }}>
                    Revenue this month
                  </Text>
                  <Text
                    style={{
                      fontSize: 16, fontFamily: font.display, color: "#4FD9E8",
                      fontVariant: ["tabular-nums"],
                    }}
                  >
                    ₹1,24,000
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
                    ₹38,200
                  </Text>
                </View>
                <Text style={{ fontSize: 16, color: "#5C6B88", marginLeft: 10 }}>›</Text>
              </View>
            </TouchableOpacity>
          </Reveal>

          {/* Status strip */}
          <Reveal delay={motion.stagger * 0.5}>
            <View style={{ flexDirection: "row", gap: 7, paddingHorizontal: space.lg, marginBottom: 8 }}>
              {[
                { val: "19", label: "Confirmed", bg: t.okDim, color: t.ok },
                { val: "5", label: "Pending", bg: t.warmDim, color: t.warm },
                { val: "2", label: "Cancelled", bg: t.badDim, color: t.bad },
              ].map((s) => (
                <View
                  key={s.label}
                  style={{
                    flex: 1,
                    backgroundColor: s.bg,
                    borderRadius: radius.md,
                    padding: 8,
                    alignItems: "center",
                  }}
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
                      fontSize: 8, fontFamily: font.bodyBold, color: s.color,
                      textTransform: "uppercase", letterSpacing: 0.5,
                    }}
                  >
                    {s.label}
                  </Text>
                </View>
              ))}
            </View>
          </Reveal>

          {/* Booking tabs */}
          <Reveal delay={motion.stagger}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 12, gap: 6, paddingBottom: 8 }}
            >
              {[`Pending (${pendingCount})`, "Confirmed", "Upcoming", "Past"].map((f, i) => (
                <TouchableOpacity
                  key={f}
                  onPress={() => setActiveBookingTab(i)}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 5,
                    borderRadius: radius.pill,
                    borderWidth: 1,
                    borderColor: i === activeBookingTab ? t.accent : t.line,
                    backgroundColor: i === activeBookingTab ? t.accent : t.surface,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 10,
                      fontFamily: font.bodySemi,
                      color: i === activeBookingTab ? t.onAccent : t.muted,
                    }}
                  >
                    {f}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Reveal>

          {/* Calendar */}
          <Reveal delay={motion.stagger * 1.5}>
            <View
              style={{
                marginHorizontal: space.lg,
                marginBottom: 6,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Text style={{ fontSize: 13, fontFamily: font.displaySemi, color: t.text }}>
                {monthName} {year}
              </Text>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <TouchableOpacity
                  onPress={() => changeMonth(-1)}
                  style={{
                    width: 24,
                    height: 24,
                    backgroundColor: t.glass,
                    borderWidth: 1,
                    borderColor: t.lineSoft,
                    borderRadius: 12,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ fontSize: 11, color: t.text }}>‹</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => changeMonth(1)}
                  style={{
                    width: 24,
                    height: 24,
                    backgroundColor: t.glass,
                    borderWidth: 1,
                    borderColor: t.lineSoft,
                    borderRadius: 12,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ fontSize: 11, color: t.text }}>›</Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={{ flexDirection: "row", paddingHorizontal: space.lg, gap: 2, marginBottom: 4 }}>
              {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                <View key={i} style={{ flex: 1, alignItems: "center" }}>
                  <Text style={{ fontSize: 9, fontFamily: font.bodyBold, color: t.faint }}>{d}</Text>
                </View>
              ))}
            </View>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                paddingHorizontal: space.lg,
                gap: 2,
                marginBottom: 8,
              }}
            >
              {getMonthDays(currentDate, allBookings).map((day, idx) => {
                const s = dayStyle(day.type);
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
                        fontFamily: day.type === "today" ? font.bodyBold : font.bodyMedium,
                        color: s.color,
                      }}
                    >
                      {day.n}
                    </Text>
                  </View>
                );
              })}
            </View>

            {/* Legend */}
            <View style={{ flexDirection: "row", gap: 10, paddingHorizontal: space.lg, marginBottom: 10 }}>
              {[
                { color: t.accent, label: "Booked" },
                { color: t.warmDim, label: "Pending" },
              ].map((l) => (
                <View key={l.label} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                  <View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: l.color }} />
                  <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.muted }}>{l.label}</Text>
                </View>
              ))}
            </View>
          </Reveal>

          {/* Booking items */}
          {filteredBookings.length === 0 ? (
            <Reveal delay={motion.stagger * 2}>
              <View style={{ alignItems: "center", paddingTop: 40 }}>
                <View
                  style={{
                    width: 56, height: 56, borderRadius: radius.pill,
                    backgroundColor: t.accentDim,
                    alignItems: "center", justifyContent: "center", marginBottom: 10,
                  }}
                >
                  <Icon name="calendar" size={26} color={t.accent} />
                </View>
                <Text style={{ fontSize: 13, fontFamily: font.bodySemi, color: t.muted }}>
                  No bookings here
                </Text>
              </View>
            </Reveal>
          ) : filteredBookings.map((b: any, i: number) => (
            <Reveal key={b.id} delay={motion.stagger * (2 + Math.min(i, 5) * 0.5)}>
              <GlassCard padded={false} style={{ marginHorizontal: space.lg, marginBottom: 8, overflow: "hidden" }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 9, padding: 11 }}>
                  <View
                    style={{
                      width: 34, height: 34, borderRadius: 17,
                      backgroundColor: t.warmDim,
                      alignItems: "center", justifyContent: "center",
                    }}
                  >
                    <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: t.warm }}>
                      {b.initials}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: t.text }}>{b.name}</Text>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                      <Icon name={b.typeIcon} size={11} color={t.muted} />
                      <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>
                        {b.service}
                      </Text>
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
                <View style={{ flexDirection: "row", borderTopWidth: 1, borderTopColor: t.lineSoft }}>
                  {[
                    { label: "Check-in", val: b.check },
                    { label: "Duration", val: b.dur },
                    { label: "Guests", val: b.pax },
                  ].map((d, j) => (
                    <View
                      key={j}
                      style={{
                        flex: 1, padding: 7, alignItems: "center",
                        borderRightWidth: j < 2 ? 1 : 0, borderRightColor: t.lineSoft,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 8, fontFamily: font.bodySemi, color: t.faint,
                          textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 2,
                        }}
                      >
                        {d.label}
                      </Text>
                      <Text style={{ fontSize: 10, fontFamily: font.bodySemi, color: t.text }}>
                        {d.val}
                      </Text>
                    </View>
                  ))}
                </View>
                {b.status === "pending" ? (
                  <View style={{ flexDirection: "row", borderTopWidth: 1, borderTopColor: t.lineSoft }}>
                    <TouchableOpacity
                      onPress={() => handleBookingStatus(b.id, "confirmed")}
                      disabled={!!updatingBookingId}
                      style={{
                        flex: 1, padding: 9, alignItems: "center",
                        borderRightWidth: 1, borderRightColor: t.lineSoft,
                      }}
                    >
                      {updatingBookingId === b.id + "confirmed" ? (
                        <ActivityIndicator size="small" color={t.ok} />
                      ) : (
                        <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.ok }}>
                          ✓ Confirm
                        </Text>
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleBookingStatus(b.id, "rejected")}
                      disabled={!!updatingBookingId}
                      style={{
                        flex: 1, padding: 9, alignItems: "center",
                        borderRightWidth: 1, borderRightColor: t.lineSoft,
                      }}
                    >
                      {updatingBookingId === b.id + "rejected" ? (
                        <ActivityIndicator size="small" color={t.bad} />
                      ) : (
                        <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.bad }}>
                          ✕ Reject
                        </Text>
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => router.push({ pathname: "/(app)/biz/booking-detail" as any, params: { id: b.id } })}
                      style={{ flex: 1, padding: 9, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 4 }}
                    >
                      <Icon name="messages" size={12} color={t.accent} />
                      <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.accent }}>
                        Chat
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View
                    style={{
                      backgroundColor: t.okDim, padding: 8, flexDirection: "row",
                      justifyContent: "space-between", borderTopWidth: 1, borderTopColor: t.lineSoft,
                    }}
                  >
                    <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: t.ok }}>
                      ✓ Confirmed & Paid
                    </Text>
                    <TouchableOpacity
                      onPress={() => router.push({ pathname: "/(app)/biz/booking-detail" as any, params: { id: b.id } })}
                    >
                      <Text style={{ fontSize: 10, fontFamily: font.bodySemi, color: t.muted }}>
                        Details →
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </GlassCard>
            </Reveal>
          ))}
          <View style={{ height: 24 }} />
        </ScrollView>
      )}
    </View>
  );
}
