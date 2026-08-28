// My Bookings, in the Fieldnotes voice.
//
// The pitch page turns this list into a trail: a dotted spine down the left
// with a stop for each booking — filled pine once it's behind you, ringed
// marigold while it's still ahead. A flat list of cards says "records"; a
// trail says "journey", which is what a booking list actually is.
//
// Same filters, same navigation, same actions as before.

import { ContourBackdrop } from "@/components/ui/ContourBackdrop";
import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { SkeletonBlock, SkeletonCard, useSkeletonPulse } from "@/components/ui/Skeleton";
import { useCancelMyBookingMutation, useDeleteItineraryMutation, useGetMyBookingsQuery } from "@/store/apiSlice";
import { font, motion, radius, space, useTheme } from "@/theme";
import React, { useCallback, useState } from "react";
import {
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

const FILTER_TABS = ["All", "Upcoming", "Pending", "Completed", "Cancelled"];

const LISTING_ICON: Record<string, IconName> = {
  hotel: "hotel", trek_guide: "trek_guide", adventure_activity: "adventure_activity",
  taxi_driver: "taxi_driver", travel_agent: "travel_agent", gear_apparel: "gear_apparel",
  ride_rental: "ride_rental",
};
const TYPE_LABEL: Record<string, string> = {
  hotel: "Stay", trek_guide: "Trek", adventure_activity: "Activity",
  taxi_driver: "Taxi", travel_agent: "Package", gear_apparel: "Gear", ride_rental: "Rental",
};

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}
function daysBetween(a: string, b: string) {
  return Math.max(1, Math.ceil((new Date(b).getTime() - new Date(a).getTime()) / 86400000));
}

type Trip = {
  id: string;
  listingId?: string;
  icon: IconName;
  type: string;
  title: string;
  status: "Upcoming" | "Pending" | "Completed" | "Cancelled";
  dates: string;
  meta: string;
  amount: string;
  done: boolean;
  cancelled: boolean;
};

function bookingToTrip(b: any): Trip {
  const days = daysBetween(b.checkIn, b.checkOut);
  const label: Record<string, Trip["status"]> = {
    confirmed: "Upcoming", pending: "Pending", completed: "Completed", cancelled: "Cancelled",
  };
  const status = label[b.status] ?? "Pending";
  return {
    id: b.id,
    listingId: b.listingId,
    icon: LISTING_ICON[b.listingType] ?? "travel_agent",
    type: TYPE_LABEL[b.listingType] ?? "Booking",
    title: b.listingTitle,
    status,
    dates: `${fmtDate(b.checkIn)} – ${fmtDate(b.checkOut)}`,
    meta: `${days} day${days > 1 ? "s" : ""} · ${b.guests} guest${b.guests > 1 ? "s" : ""}`,
    amount: b.totalAmount ? `₹${b.totalAmount.toLocaleString("en-IN")}` : "",
    done: b.status === "completed",
    cancelled: b.status === "cancelled",
  };
}

export default function PlanScreen({ onNavigate }: { onNavigate: (s: string, params?: any) => void }) {
  const { t } = useTheme();
  const { width } = useWindowDimensions();
  const [activeTab, setActiveTab] = useState(0);
  const { data, isLoading, refetch } = useGetMyBookingsQuery();
  const [deleteItinerary] = useDeleteItineraryMutation();
  const [cancelBooking] = useCancelMyBookingMutation();

  const handleDeleteTrip = (trip: Trip) => {
    Alert.alert(
      "Delete Trip",
      `Are you sure you want to remove "${trip.title}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              if (trip.id.startsWith("uuid-itin")) {
                await deleteItinerary(trip.id).unwrap();
              } else {
                await cancelBooking({ id: trip.id }).unwrap();
              }
              await refetch();
              Alert.alert("Removed", "Trip has been removed.");
            } catch (e: any) {
              Alert.alert("Error", e?.data?.error ?? "Unable to remove trip.");
            }
          },
        },
      ]
    );
  };
  const trips: Trip[] = (data?.data?.items ?? []).map(bookingToTrip);

  const match = (trip: Trip, tab: number) =>
    tab === 0 || trip.status === FILTER_TABS[tab];
  const filtered = trips.filter((trip) => match(trip, activeTab));

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  /** Pine once it's behind you, vermilion if it fell through, marigold ahead. */
  const stopColor = (trip: Trip) =>
    trip.cancelled ? t.bad : trip.done ? t.ok : t.accent;

  const statusChip = (trip: Trip): { bg: string; color: string; icon: IconName } => {
    switch (trip.status) {
      case "Upcoming":  return { bg: t.okDim, color: t.ok, icon: "done" };
      case "Pending":   return { bg: t.warmDim, color: t.warm, icon: "clock" };
      case "Completed": return { bg: t.accentDim, color: t.heading, icon: "check" };
      case "Cancelled": return { bg: t.badDim, color: t.bad, icon: "prohibit" };
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.ground }}
      showsVerticalScrollIndicator={false}
      stickyHeaderIndices={[1]}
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
      {/* ── Title + the two ways to add a trip ── */}
      <View style={{ paddingHorizontal: space.lg, paddingTop: 14, paddingBottom: 4 }}>
        <Text style={{ fontSize: 23, fontFamily: font.bodyBold, color: t.text, letterSpacing: -0.6 }}>
          My Bookings
        </Text>
        <Text style={{ fontSize: 11.5, fontFamily: font.bodyMedium, color: t.muted, marginTop: 1 }}>
          Trips you&apos;ve booked
        </Text>

        <View style={{ flexDirection: "row", gap: 8, marginTop: 13 }}>
          <PressableScale
            onPress={() => onNavigate("ai-planner")}
            style={{
              flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6,
              backgroundColor: t.accent, borderRadius: radius.md, paddingVertical: 11,
            }}
          >
            <Icon name="add" size={15} color={t.onAccent} weight="bold" />
            <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: t.onAccent }}>
              New Plan
            </Text>
          </PressableScale>
          <PressableScale
            onPress={() => onNavigate("saved-itineraries")}
            style={{
              flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6,
              backgroundColor: t.surface, borderRadius: radius.md, paddingVertical: 11,
              borderWidth: 1, borderColor: t.line,
            }}
          >
            <Icon name="map" size={14} color={t.sky} weight="fill" />
            <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: t.text }}>
              Itineraries
            </Text>
          </PressableScale>
        </View>
      </View>

      {/* ── Filters (sticky) ── */}
      <View style={{ backgroundColor: t.ground, paddingTop: 12, paddingBottom: 10 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: space.lg, gap: 7 }}
        >
          {FILTER_TABS.map((tab, i) => {
            const on = i === activeTab;
            const count = trips.filter((trip) => match(trip, i)).length;
            return (
              <TouchableOpacity
                key={tab}
                activeOpacity={0.8}
                onPress={() => setActiveTab(i)}
                style={{
                  flexDirection: "row", alignItems: "center", gap: 5,
                  paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill,
                  backgroundColor: on ? t.accentDim : t.surface,
                  borderWidth: 1, borderColor: on ? t.accent : t.line,
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontFamily: on ? font.bodyBold : font.bodySemi,
                    color: on ? t.heading : t.muted,
                  }}
                >
                  {tab}
                </Text>
                <Text
                  style={{
                    fontSize: 9.5, fontFamily: font.bodyBold,
                    color: on ? t.heading : t.faint, fontVariant: ["tabular-nums"],
                  }}
                >
                  {count}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* ── The trail ── */}
      {isLoading ? (
        <View style={{ paddingHorizontal: space.lg, gap: 10 }}>
          <TripSkeleton />
          <TripSkeleton delay={140} />
          <TripSkeleton delay={280} />
        </View>
      ) : filtered.length === 0 ? (
        <Reveal>
          <View
            style={{
              marginHorizontal: space.lg, borderRadius: radius.xxl,
              overflow: "hidden", borderWidth: 1, borderColor: t.line,
            }}
          >
            <ContourBackdrop width={width - space.lg * 2} height={200} />
            <View style={{ padding: 24, alignItems: "center" }}>
              <View
                style={{
                  width: 46, height: 46, borderRadius: 23,
                  backgroundColor: "rgba(255,255,255,0.12)",
                  alignItems: "center", justifyContent: "center", marginBottom: 12,
                }}
              >
                <Icon name="map" size={24} color="#FFFFFF" />
              </View>
              <Text style={{ fontSize: 15, fontFamily: font.bodyBold, color: "#FFFFFF" }}>
                {activeTab === 0 ? "No bookings yet" : `Nothing ${FILTER_TABS[activeTab].toLowerCase()}`}
              </Text>
              <Text
                style={{
                  fontSize: 11.5, fontFamily: font.bodyMedium, lineHeight: 17,
                  color: "rgba(255,255,255,0.78)", textAlign: "center", marginTop: 4, marginBottom: 16,
                }}
              >
                {activeTab === 0
                  ? "Plan a route and your bookings will line up here as a trail."
                  : "Nothing in this stage right now. Try another filter."}
              </Text>
              <PressableScale
                onPress={() => onNavigate("ai-planner")}
                style={{
                  flexDirection: "row", alignItems: "center", gap: 6,
                  backgroundColor: t.accent, borderRadius: radius.pill,
                  paddingHorizontal: 18, paddingVertical: 10,
                }}
              >
                <Icon name="sparkle" size={14} color={t.onAccent} weight="fill" />
                <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: t.onAccent }}>
                  Plan a trip
                </Text>
              </PressableScale>
            </View>
          </View>
        </Reveal>
      ) : (
        <View style={{ paddingHorizontal: space.lg }}>
          {filtered.map((trip, i) => {
            const chip = statusChip(trip);
            const last = i === filtered.length - 1;
            return (
              <Reveal key={trip.id} delay={motion.stagger * Math.min(i, 6) * 0.6}>
                <View style={{ flexDirection: "row" }}>
                  {/* the spine: a dot for this stop, a dotted line onward */}
                  <View style={{ width: 22, alignItems: "center" }}>
                    <View
                      style={{
                        width: 11, height: 11, borderRadius: 6, marginTop: 15,
                        borderWidth: 2.5, borderColor: stopColor(trip),
                        backgroundColor: trip.done ? stopColor(trip) : t.surface,
                      }}
                    />
                    {!last && (
                      <View
                        style={{
                          flex: 1, width: 0, marginTop: 3, marginBottom: -3,
                          borderLeftWidth: 2, borderStyle: "dashed", borderColor: t.line,
                        }}
                      />
                    )}
                  </View>

                  <PressableScale
                    onPress={() => onNavigate("itinerary", { id: trip.id })}
                    style={{
                      flex: 1, marginBottom: 10, padding: 12,
                      backgroundColor: t.surface, borderRadius: radius.xl,
                      borderWidth: 1, borderColor: t.line,
                      opacity: trip.done || trip.cancelled ? 0.72 : 1,
                    }}
                  >
                    <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
                      <View
                        style={{
                          width: 34, height: 34, borderRadius: radius.sm,
                          backgroundColor: t.accentDim,
                          alignItems: "center", justifyContent: "center",
                        }}
                      >
                        <Icon name={trip.icon} size={18} color={t.accent} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text
                          style={{ fontSize: 12.5, fontFamily: font.bodyBold, color: t.text, letterSpacing: -0.2 }}
                          numberOfLines={1}
                        >
                          {trip.title}
                        </Text>
                        <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: t.muted, marginTop: 1 }}>
                          {trip.dates} · {trip.meta}
                        </Text>
                      </View>
                      <View
                        style={{
                          flexDirection: "row", alignItems: "center", gap: 4,
                          backgroundColor: chip.bg, borderRadius: radius.pill,
                          paddingHorizontal: 8, paddingVertical: 3.5,
                        }}
                      >
                        <Icon name={chip.icon} size={10} color={chip.color} weight="fill" />
                        <Text style={{ fontSize: 9.5, fontFamily: font.bodyBold, color: chip.color }}>
                          {trip.status}
                        </Text>
                      </View>
                    </View>

                    <View
                      style={{
                        flexDirection: "row", justifyContent: "space-between", alignItems: "center",
                        marginTop: 10, paddingTop: 9,
                        borderTopWidth: 1, borderTopColor: t.lineSoft,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 9.5, fontFamily: font.bodyBold, letterSpacing: 1.2,
                          textTransform: "uppercase", color: t.faint,
                        }}
                      >
                        {trip.type}
                      </Text>
                      {trip.amount ? (
                        <Text
                          style={{
                            fontSize: 14, fontFamily: font.bodyBold, color: t.text,
                            fontVariant: ["tabular-nums"],
                          }}
                        >
                          {trip.amount}
                        </Text>
                      ) : null}
                    </View>

                    <View style={{ flexDirection: "row", gap: 6, marginTop: 10 }}>
                      <CardAction icon="eye" label="View" onPress={() => onNavigate("itinerary", { id: trip.id })} />
                      <CardAction icon="map" label="Map" onPress={() => onNavigate("map-view", { id: trip.id })} tone="sky" />
                      <CardAction icon="chats" label="Chat" onPress={() => onNavigate("booking-chat", { bookingId: trip.id, listingId: trip.listingId, listingName: trip.title })} />
                      <CardAction icon="trash" tone="bad" onPress={() => handleDeleteTrip(trip)} />
                    </View>
                  </PressableScale>
                </View>
              </Reveal>
            );
          })}
        </View>
      )}

      {/* ── Sharing note ── */}
      <View style={{ paddingHorizontal: space.lg, paddingTop: 6 }}>
        <View
          style={{
            backgroundColor: t.surface, borderRadius: radius.lg,
            borderWidth: 1, borderColor: t.line,
            borderLeftWidth: 3, borderLeftColor: t.sky,
            padding: 12, flexDirection: "row", gap: 9, alignItems: "flex-start",
          }}
        >
          <Icon name="send" size={15} color={t.sky} weight="fill" />
          <Text style={{ flex: 1, fontSize: 11, lineHeight: 16, fontFamily: font.bodyMedium, color: t.muted }}>
            Share your itinerary directly with followers in the app — no PDF needed. They can copy
            it as their own plan too.
          </Text>
        </View>
      </View>

      <View style={{ height: 90 }} />
    </ScrollView>
  );
}

/**
 * Compact card action. Label is optional so a destructive action can be an
 * icon alone without shouting.
 */
function CardAction({
  icon, label, onPress, tone = "accent",
}: {
  icon: IconName;
  label?: string;
  onPress?: () => void;
  tone?: "accent" | "sky" | "bad";
}) {
  const { t } = useTheme();
  const color = tone === "sky" ? t.sky : tone === "bad" ? t.bad : t.heading;
  const bg = tone === "sky" ? t.skyDim : tone === "bad" ? t.badDim : t.accentDim;

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      style={{
        flex: label ? 1 : 0, width: label ? undefined : 36,
        flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5,
        backgroundColor: bg, borderRadius: radius.sm, paddingVertical: 7,
      }}
    >
      <Icon name={icon} size={13} color={color} weight="fill" />
      {label ? (
        <Text style={{ fontSize: 10.5, fontFamily: font.bodyBold, color }}>{label}</Text>
      ) : null}
    </TouchableOpacity>
  );
}

function TripSkeleton({ delay = 0 }: { delay?: number }) {
  const opacity = useSkeletonPulse(delay);
  return (
    <SkeletonCard>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <SkeletonBlock w={34} h={34} round={9} opacity={opacity} />
        <View style={{ flex: 1 }}>
          <SkeletonBlock w="66%" h={11} opacity={opacity} />
          <SkeletonBlock w="44%" h={9} mt={6} opacity={opacity} />
        </View>
        <SkeletonBlock w={62} h={16} opacity={opacity} />
      </View>
      <SkeletonBlock w="100%" h={9} mt={14} opacity={opacity} />
      <SkeletonBlock w="100%" h={26} mt={10} round={9} opacity={opacity} />
    </SkeletonCard>
  );
}
