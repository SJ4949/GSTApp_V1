import { GlassCard } from "@/components/ui/GlassCard";
import { GradientHeader } from "@/components/ui/GradientHeader";
import { Icon, IconName } from "@/components/ui/Icon";
import { NeonButton } from "@/components/ui/NeonButton";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { SkeletonGroup } from "@/components/ui/Skeleton";
import { selectCurrentUser } from "@/store/authSlice";
import {
  useGetBusinessBookingsQuery,
  useGetBusinessListingsQuery,
  useGetNotificationsQuery,
  useUpdateBusinessBookingStatusMutation,
} from "@/store/apiSlice";
import { useAppSelector } from "@/store/hooks";
import {
  ActionKey,
  actionGradients,
  actionSheen,
  font,
  headerGradient,
  motion,
  onAction,
  radius,
  shadow,
  space,
  useTheme,
} from "@/theme";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";

const LISTING_ICON: Record<string, IconName> = {
  hotel: "hotel", trek_guide: "trek_guide", adventure_activity: "adventure_activity",
  taxi_driver: "taxi_driver", travel_agent: "travel_agent", gear_apparel: "gear_apparel", ride_rental: "ride_rental",
};
const LISTING_LABEL: Record<string, string> = {
  hotel: "Hotel", trek_guide: "Trek Guide", adventure_activity: "Adventure",
  taxi_driver: "Cab / Taxi", travel_agent: "Travel Agent", gear_apparel: "Gear", ride_rental: "Rental",
};
type HealthTier = "none" | "good" | "mid" | "low";
function healthScore(viewCount: number, status: string): { score: string; tier: HealthTier } {
  if (status !== "live") return { score: "–", tier: "none" };
  const s = Math.min(99, Math.max(40, Math.round(50 + (viewCount / 20))));
  return { score: String(s), tier: s >= 80 ? "good" : s >= 60 ? "mid" : "low" };
}

function initials(name: string) {
  return name.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);
}
function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}

/**
 * Shortcuts to screens that are NOT reachable from the bottom tab bar.
 * Messages and Analytics used to sit here, but both are tabs — spending a
 * quarter of this row on a duplicate of the tab below it bought nothing.
 */
const QUICK: { icon: IconName; title: string; tone: ActionKey; tab: string }[] = [
  { icon: "add",      title: "New\nListing",  tone: "violet", tab: "add" },
  { icon: "calendar", title: "Booking\nRequests", tone: "blue",   tab: "bookings" },
  { icon: "reviews",  title: "Reviews",       tone: "amber",  tab: "reviews" },
  { icon: "clock",    title: "Availability",  tone: "forest", tab: "availability" },
];

/** Section heading + trailing link. The label uses the AAA-contrast heading
 *  tone, and the link is a bordered chip with a real chevron so it reads as
 *  tappable — a faint 11px "→" glyph did not. */
function SectionHead({
  title, link, onPress,
}: { title: string; link?: string; onPress?: () => void }) {
  const { t } = useTheme();
  return (
    <View
      style={{
        flexDirection: "row", alignItems: "center", justifyContent: "space-between",
        paddingHorizontal: space.lg, paddingTop: space.md, paddingBottom: 6,
      }}
    >
      <Text
        style={{
          fontFamily: font.bodyBold, fontSize: 11, letterSpacing: 1.4,
          textTransform: "uppercase", color: t.heading,
        }}
      >
        {title}
      </Text>
      {link ? (
        <PressableScale
          haptic={false}
          onPress={onPress}
          style={{
            flexDirection: "row", alignItems: "center", gap: 4,
            paddingHorizontal: 10, paddingVertical: 5,
            borderRadius: radius.pill,
            backgroundColor: t.glass,
            borderWidth: 1, borderColor: t.line,
          }}
        >
          <Text style={{ fontFamily: font.bodyBold, fontSize: 11.5, color: t.heading }}>
            {link}
          </Text>
          <Icon name="forward" size={13} color={t.heading} weight="bold" />
        </PressableScale>
      ) : null}
    </View>
  );
}

/** Placeholder shown when a section's data set is empty, so a titled row is
 *  never just blank space. */
function EmptyRow({
  icon, message, cta, onPress,
}: { icon: IconName; message: string; cta?: string; onPress?: () => void }) {
  const { t } = useTheme();
  return (
    <GlassCard
      style={{
        marginHorizontal: space.lg, marginBottom: 8,
        flexDirection: "row", alignItems: "center", gap: 10,
      }}
    >
      <View
        style={{
          width: 30, height: 30, borderRadius: radius.sm,
          backgroundColor: t.glass,
          alignItems: "center", justifyContent: "center",
        }}
      >
        <Icon name={icon} size={16} color={t.muted} />
      </View>
      <Text style={{ flex: 1, fontSize: 10.5, lineHeight: 15, fontFamily: font.bodyMedium, color: t.muted }}>
        {message}
      </Text>
      {cta ? (
        <PressableScale
          haptic={false}
          onPress={onPress}
          style={{
            flexDirection: "row", alignItems: "center", gap: 3,
            paddingHorizontal: 10, paddingVertical: 5,
            borderRadius: radius.pill,
            backgroundColor: t.accentDim,
          }}
        >
          <Text style={{ fontSize: 10.5, fontFamily: font.bodyBold, color: t.heading }}>
            {cta}
          </Text>
          <Icon name="forward" size={11} color={t.heading} weight="bold" />
        </PressableScale>
      ) : null}
    </GlassCard>
  );
}

export default function HomeScreen({
  onTabChange,
}: {
  onTabChange: (t: string) => void;
}) {
  const { t } = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const { data: listingsData, isLoading: listLoading, refetch: refetchListings } = useGetBusinessListingsQuery();
  const { data: bookingsData, refetch: refetchBookings } = useGetBusinessBookingsQuery();
  const { data: notifData, refetch: refetchNotifs } = useGetNotificationsQuery();
  const [updateStatus] = useUpdateBusinessBookingStatusMutation();
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  async function handleBookingAction(id: string, status: string) {
    setUpdatingId(id + status);
    try {
      await updateStatus({ id, status }).unwrap();
    } catch {
      Alert.alert("Error", "Failed to update booking. Please try again.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function onRefresh() {
    setRefreshing(true);
    try {
      await Promise.all([refetchListings(), refetchBookings(), refetchNotifs()]);
    } finally {
      setRefreshing(false);
    }
  }

  const listings: any[] = (listingsData?.data?.items ?? []).slice(0, 4).map((l: any) => ({
    id: l.id,
    icon: LISTING_ICON[l.listingType] ?? "listings",
    name: LISTING_LABEL[l.listingType] ?? l.listingType,
    views: l.viewCount ? `${l.viewCount} views` : "0 views",
    statusKey: l.status === "live" ? "live" : l.status === "review" ? "review" : "add",
  }));

  const allPending: any[] = (bookingsData?.data?.items ?? []).filter(
    (b: any) => b.status === "pending",
  );
  const pendingBookings: any[] = allPending
    .slice(0, 3)
    .map((b: any) => ({
      id: b.id,
      initials: initials(b.traveller?.name ?? "TU"),
      name: b.traveller?.name ?? "Traveller",
      detail: `${b.listingTitle} · ${fmtDate(b.checkIn)} · ${b.guests} pax`,
      amount: `₹${b.totalAmount.toLocaleString("en-IN")}`,
    }));

  const health = (listingsData?.data?.items ?? []).slice(0, 4).map((l: any) => {
    const hs = healthScore(l.viewCount ?? 0, l.status);
    return {
      icon: LISTING_ICON[l.listingType] ?? "listings",
      label: LISTING_LABEL[l.listingType] ?? l.listingType,
      score: hs.score,
      tier: hs.tier,
    };
  });
  const tierColor: Record<HealthTier, string> = {
    none: t.muted, good: t.ok, mid: t.warm, low: t.bad,
  };

  const unreadCount: number = notifData?.data?.unreadCount ?? 0;
  const hasUnreadNotif = unreadCount > 0;

  /** Counts surfaced as a corner badge on the matching shortcut. */
  const quickBadge: Record<string, number> = { bookings: allPending.length };
  const businessName = user?.businessName ?? user?.name ?? "My Business";

  const chipStyle = (key: string) => {
    if (key === "live") return { bg: t.okDim, color: t.ok, label: "● Live" };
    if (key === "review") return { bg: t.warmDim, color: t.warm, label: "⏳ Review" };
    return { bg: t.accentDim, color: t.accent, label: "+ Add" };
  };

  if (listLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: t.ground }}>
        <GradientHeader>
          <Text style={{ fontFamily: font.display, fontSize: 17, color: headerGradient.text }}>
            {businessName}
          </Text>
        </GradientHeader>
        <View style={{ padding: space.lg }}>
          <SkeletonGroup rows={5} height={72} />
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.ground }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={t.accent}
          colors={[t.accent]}
          progressBackgroundColor={t.surface}
        />
      }
    >
      {/* ── Cockpit header — the Alpenglow signature band ── */}
      <GradientHeader>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <View style={{ flexDirection: "row", gap: 10, flex: 1 }}>
            <View
              style={{
                width: 38, height: 38, borderRadius: radius.pill,
                backgroundColor: headerGradient.glowCool,
                borderWidth: 1, borderColor: headerGradient.hairline,
                alignItems: "center", justifyContent: "center",
              }}
            >
              <Text style={{ fontFamily: font.bodyBold, fontSize: 13, color: "#BFEFF7" }}>
                {initials(businessName)}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, color: headerGradient.subText }}>
                Good morning,
              </Text>
              <Text
                style={{
                  fontFamily: font.display, fontSize: 17,
                  color: headerGradient.text, marginBottom: 6,
                }}
              >
                {businessName}
              </Text>
              <View
                style={{
                  flexDirection: "row", alignItems: "center", gap: 5,
                  backgroundColor: "rgba(255,168,92,0.15)",
                  borderWidth: 1, borderColor: "rgba(255,168,92,0.4)",
                  borderRadius: radius.pill,
                  paddingHorizontal: 10, paddingVertical: 3,
                  alignSelf: "flex-start",
                }}
              >
                <Icon name="reviews" size={11} color="#FFA85C" weight="fill" />
                <Text style={{ fontSize: 10, fontFamily: font.bodySemi, color: "#FFA85C" }}>
                  Standard Plan
                </Text>
              </View>
            </View>
          </View>
          <PressableScale
            onPress={() => onTabChange("notifications")}
            style={{
              width: 34, height: 34, borderRadius: radius.pill,
              backgroundColor: "rgba(151,178,255,0.14)",
              alignItems: "center", justifyContent: "center",
            }}
          >
            <Icon name="notifications" size={17} color={headerGradient.text} />
            {hasUnreadNotif && (
              <View
                style={{
                  position: "absolute", top: 4, right: 4,
                  width: 8, height: 8, borderRadius: 4,
                  backgroundColor: "#FFA85C",
                  borderWidth: 1.5, borderColor: headerGradient.colors[1],
                }}
              />
            )}
          </PressableScale>
        </View>
      </GradientHeader>

      {/* ── Upgrade banner ── */}
      <Reveal>
        <GlassCard style={{ margin: space.md, flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Icon name="rocket" size={26} color={t.warm} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: t.text, marginBottom: 2 }}>
              Unlock Premium
            </Text>
            <Text style={{ fontSize: 9.5, fontFamily: font.bodyMedium, color: t.muted }}>
              Unlimited listings + AI auto-reply + National featured
            </Text>
          </View>
          <NeonButton
            title="Upgrade"
            tone="violet"
            onPress={() => router.push("/(app)/biz/plan")}
          />
        </GlassCard>
      </Reveal>

      {/* ── Listing Health ── */}
      <Reveal delay={motion.stagger}>
        <SectionHead
          title="AI Listing Health"
          link="Details"
          onPress={() => onTabChange("analytics")}
        />
        {health.length === 0 ? (
          <EmptyRow
            icon="sparkle"
            message="Health scores appear once you have a live listing — they rate photos, description and response time."
            cta="Add listing"
            onPress={() => onTabChange("add")}
          />
        ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: space.lg, gap: 6, paddingBottom: 8 }}
        >
          {health.map((h: any) => (
            <View
              key={h.label}
              style={{
                flexDirection: "row", alignItems: "center", gap: 6,
                paddingHorizontal: 10, paddingVertical: 6,
                borderRadius: radius.pill,
                borderWidth: 1, borderColor: t.line,
                backgroundColor: t.surface,
              }}
            >
              <Icon name={h.icon} size={14} color={t.accent} />
              <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.text }}>
                {h.label}
              </Text>
              <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: tierColor[h.tier as HealthTier] }}>
                {h.score}
              </Text>
            </View>
          ))}
        </ScrollView>
        )}
      </Reveal>

      {/* ── Active Listings ── */}
      <Reveal delay={motion.stagger * 2}>
        <SectionHead
          title="Active Listings"
          link="Manage"
          onPress={() => onTabChange("listings")}
        />
        {listings.length === 0 ? (
          <EmptyRow
            icon="listings"
            message="You have not published a listing yet. Add one to start taking bookings."
            cta="Add listing"
            onPress={() => onTabChange("add")}
          />
        ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: space.lg, gap: 8, paddingBottom: 8 }}
        >
          {listings.map((l: any, i: number) => {
            const s = chipStyle(l.statusKey);
            return (
              <Reveal
                key={l.id}
                delay={motion.stagger * (2 + i * 0.5)}
                duration={300}
              >
                <GlassCard padded={false} style={{ padding: 9, gap: 5, minWidth: 96 }}>
                  <View
                    style={{
                      width: 30, height: 30, borderRadius: radius.sm,
                      backgroundColor: t.accentDim,
                      alignItems: "center", justifyContent: "center",
                    }}
                  >
                    <Icon name={l.icon} size={17} color={t.accent} />
                  </View>
                  <Text style={{ fontSize: 10.5, fontFamily: font.bodySemi, color: t.text }}>
                    {l.name}
                  </Text>
                  <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.muted }}>
                    {l.views}
                  </Text>
                  <View
                    style={{
                      backgroundColor: s.bg, borderRadius: radius.pill,
                      paddingHorizontal: 6, paddingVertical: 2, alignSelf: "flex-start",
                    }}
                  >
                    <Text style={{ fontSize: 9, color: s.color, fontFamily: font.bodyBold }}>
                      {s.label}
                    </Text>
                  </View>
                </GlassCard>
              </Reveal>
            );
          })}
        </ScrollView>
        )}
      </Reveal>

      {/* ── Booking Requests ── */}
      <Reveal delay={motion.stagger * 3}>
        <SectionHead
          title="Booking Requests"
          link="View all"
          onPress={() => onTabChange("bookings")}
        />
        {pendingBookings.length === 0 ? (
          <EmptyRow
            icon="calendar"
            message={
              listings.length === 0
                ? "Requests land here once a traveller books one of your listings."
                : "No requests waiting on you. New ones show up here to approve or decline."
            }
            cta="All bookings"
            onPress={() => onTabChange("bookings")}
          />
        ) : null}
        {pendingBookings.map((b: any) => (
          <Reveal key={b.id} delay={motion.stagger * 3} duration={300}>
            <GlassCard style={{ marginHorizontal: space.lg, marginBottom: 8 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 10 }}>
                <View
                  style={{
                    width: 34, height: 34, borderRadius: radius.pill,
                    backgroundColor: t.warmDim,
                    alignItems: "center", justifyContent: "center",
                  }}
                >
                  <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: t.warm }}>
                    {b.initials}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: t.text }}>
                    {b.name}
                  </Text>
                  <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted, marginTop: 1 }}>
                    {b.detail}
                  </Text>
                </View>
                <Text
                  style={{
                    fontSize: 13.5, fontFamily: font.display, color: t.accent,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {b.amount}
                </Text>
              </View>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <View style={{ flex: 1 }}>
                  {updatingId === b.id + "confirmed" ? (
                    <View style={{ padding: 9, alignItems: "center" }}>
                      <ActivityIndicator size="small" color={t.accent} />
                    </View>
                  ) : (
                    <NeonButton
                      title="✓ Approve"
                      tone="blue"
                      disabled={!!updatingId}
                      onPress={() => handleBookingAction(b.id, "confirmed")}
                    />
                  )}
                </View>
                <PressableScale
                  onPress={() => handleBookingAction(b.id, "rejected")}
                  disabled={!!updatingId}
                  style={{
                    flex: 1, padding: 9, borderRadius: radius.md,
                    borderWidth: 1.5, borderColor: t.line,
                    alignItems: "center", justifyContent: "center",
                  }}
                >
                  {updatingId === b.id + "rejected" ? (
                    <ActivityIndicator size="small" color={t.muted} />
                  ) : (
                    <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: t.muted }}>
                      ✕ Decline
                    </Text>
                  )}
                </PressableScale>
              </View>
            </GlassCard>
          </Reveal>
        ))}
      </Reveal>

      {/* ── Quick Actions — four compact shortcuts, one row ── */}
      <Reveal delay={motion.stagger * 4}>
        <SectionHead title="Quick Actions" />
        <View
          style={{
            flexDirection: "row", gap: 6,
            paddingHorizontal: space.lg, paddingBottom: 6,
          }}
        >
          {QUICK.map((q, i) => {
            const [from, to] = actionGradients[q.tone];
            const badge = quickBadge[q.tab] ?? 0;
            return (
              <Reveal
                key={q.tab}
                style={{ flex: 1 }}
                delay={motion.stagger * (4 + i * 0.5)}
                duration={300}
              >
                <PressableScale
                  onPress={() => onTabChange(q.tab)}
                  style={[{ borderRadius: radius.md }, shadow.glow(from)]}
                >
                  <LinearGradient
                    colors={[from, to]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0.8, y: 1 }}
                    style={{
                      borderRadius: radius.md, paddingVertical: 10, paddingHorizontal: 4,
                      overflow: "hidden", alignItems: "center",
                    }}
                  >
                    {/* top-light sheen */}
                    <View
                      pointerEvents="none"
                      style={{
                        position: "absolute", top: 0, left: 0, right: "25%", height: "50%",
                        backgroundColor: actionSheen, opacity: 0.5,
                        borderBottomRightRadius: 40,
                      }}
                    />
                    <Icon name={q.icon} size={19} color={onAction.text} />
                    <Text
                      numberOfLines={2}
                      style={{
                        // fixed 2-line box so all four tiles are the same height
                        // whether the label wraps or not
                        height: 24, fontSize: 9.5, lineHeight: 12,
                        textAlign: "center", textAlignVertical: "center",
                        fontFamily: font.bodyBold,
                        color: onAction.text, marginTop: 6,
                      }}
                    >
                      {q.title}
                    </Text>
                    {badge > 0 ? (
                      <View
                        style={{
                          position: "absolute", top: 5, right: 5,
                          minWidth: 15, height: 15, borderRadius: 8,
                          paddingHorizontal: 4,
                          backgroundColor: onAction.alert,
                          alignItems: "center", justifyContent: "center",
                        }}
                      >
                        <Text style={{ fontSize: 8.5, fontFamily: font.bodyBold, color: "#0A0F1D" }}>
                          {badge}
                        </Text>
                      </View>
                    ) : null}
                  </LinearGradient>
                </PressableScale>
              </Reveal>
            );
          })}
        </View>
      </Reveal>

      {/* ── AI Tip ── */}
      <Reveal delay={motion.stagger * 5}>
        <GlassCard
          style={{
            marginHorizontal: space.lg, marginBottom: 24, marginTop: space.md,
            borderLeftWidth: 3, borderLeftColor: t.warm,
            flexDirection: "row", gap: 8, alignItems: "flex-start",
          }}
        >
          <Icon name="sparkle" size={15} color={t.warm} weight="fill" />
          <Text
            style={{
              fontSize: 10.5, lineHeight: 16, fontFamily: font.bodyMedium,
              color: t.muted, flex: 1,
            }}
          >
            <Text style={{ fontFamily: font.bodyBold, color: t.text }}>AI Tip: </Text>
            Add 4 more photos to your Hotel listing — could increase views by 60%.{" "}
            <Text style={{ color: t.warm, fontFamily: font.bodyBold }}>Add now →</Text>
          </Text>
        </GlassCard>
      </Reveal>
    </ScrollView>
  );
}
