// Day map for an itinerary.
//
// The stops are drawn as a dashed route with numbered pins — the same visual
// language as the Plan trail and the profile travel map, so "a journey" reads
// the same way everywhere. It was a dotted green rectangle with absolutely
// positioned circles before.
//
// Read-only, exactly as before: the same share sheet, the same day selector,
// the same taps through to place-detail.

import { FieldHeader, HeaderAction } from "@/components/ui/FieldHeader";
import { Icon } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { openInGoogleMaps } from "@/lib/mapsHelper";
import { useGetItinerariesQuery, useGetItineraryByIdQuery, useGetMyBookingsQuery } from "@/store/apiSlice";
import { font, motion, radius, space, useTheme } from "@/theme";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Share,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import { useFieldColors } from "./tokens";

const MAP_H = 220;

export default function MapViewScreen() {
  const C = useFieldColors();
  const { t } = useTheme();
  const { width } = useWindowDimensions();

  const { id: paramId } = useLocalSearchParams<{ id?: string }>();
  const { data: listData, isLoading: isListLoading } = useGetItinerariesQuery();
  const { data: bookingsData } = useGetMyBookingsQuery();

  const itineraries: any[] = useMemo(() => (Array.isArray(listData?.data) ? listData.data : []), [listData]);
  const bookings: any[] = useMemo(() => (Array.isArray(bookingsData?.data?.items) ? bookingsData.data.items : []), [bookingsData]);

  const savedMatch = useMemo(() => {
    if (!paramId) return itineraries[0];
    return itineraries.find((i) => i.id === paramId);
  }, [paramId, itineraries]);

  const bookingMatch = useMemo(() => {
    if (!paramId) return null;
    return bookings.find((b) => b.id === paramId);
  }, [paramId, bookings]);

  const isBookingId = !!paramId?.startsWith("uuid-bkg");
  const activeFetchId = isBookingId ? "" : (paramId || savedMatch?.id || "");

  const { data: itemData, isLoading: isItemLoading } = useGetItineraryByIdQuery(activeFetchId, { skip: !activeFetchId });

  const bookingItin = useMemo(() => {
    if (!bookingMatch) return null;
    const b = bookingMatch;
    const checkInStr = b.checkIn ? new Date(b.checkIn).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "";
    const checkOutStr = b.checkOut ? new Date(b.checkOut).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "";
    return {
      id: b.id,
      title: b.listingTitle || "Trip Itinerary",
      destination: b.city || b.listingTitle || "Destination",
      days: [
        {
          day: 1,
          date: checkInStr || "Day 1",
          sub: "Arrival & Check-in",
          places: [
            { id: "b1", emoji: "🏨", name: `Check-in: ${b.listingTitle}`, time: "2:00 PM", dur: "1h", bg: C.blueBg, travel: null },
            { id: "b2", emoji: "🍽️", name: "Welcome Lunch & Local Exploration", time: "3:30 PM", dur: "2h", bg: C.cream2, travel: null },
          ],
        },
        {
          day: 2,
          date: checkOutStr || "Day 2",
          sub: "Local Sightseeing & Departure",
          places: [
            { id: "b3", emoji: "📷", name: "Sightseeing & Highlights", time: "10:00 AM", dur: "3h", bg: C.amberMid, travel: null },
            { id: "b4", emoji: "🚗", name: "Check-out & Return Journey", time: "1:00 PM", dur: "1h", bg: C.coralBg, travel: null },
          ],
        },
      ],
    };
  }, [bookingMatch, C]);

  const fetchedItin = itemData?.data ?? itemData;
  const itin = (fetchedItin && fetchedItin.id)
    ? fetchedItin
    : (savedMatch ?? bookingItin ?? itineraries[0]);

  const isLoading = (activeFetchId && isItemLoading && !itin) || (!activeFetchId && isListLoading);

  const days: any[] = useMemo(() => {
    let d = itin?.days;
    if (typeof d === "string" && d.trim()) {
      try { d = JSON.parse(d); } catch {}
    }
    return Array.isArray(d) ? d : [];
  }, [itin?.days]);

  const [activeDay, setActiveDay] = useState(0);
  const day = days[activeDay] ?? days[0];
  // Memoised so the pin layout below doesn't recompute on every render.
  const places: any[] = useMemo(() => (Array.isArray(day?.places) ? day.places : []), [day]);

  const mapW = width - space.lg * 2;

  // Deterministic layout for the stylised (non-geo) route: stops walk left to
  // right, alternating above and below the spine so labels never collide.
  const pins = useMemo(
    () =>
      places.map((p, i) => {
        const frac = places.length > 1 ? i / (places.length - 1) : 0.5;
        const x = 32 + frac * (mapW - 64);
        const y = MAP_H / 2 + (i % 2 === 0 ? -32 : 32) - 8;
        return { ...p, num: i + 1, x, y };
      }),
    [places, mapW],
  );

  const routePath = pins
    .map((p, i) => {
      if (i === 0) return `M${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      const prev = pins[i - 1];
      const cx = (prev.x + p.x) / 2;
      return `Q${cx.toFixed(1)} ${prev.y.toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    })
    .join(" ");

  const handleLaunchGoogleMaps = () => {
    if (!places || places.length === 0) {
      openInGoogleMaps({ query: itin?.destination || itin?.title || "India" });
      return;
    }
    const origin = places[0]?.name;
    const destination = places[places.length - 1]?.name;
    const waypoints = places.length > 2 ? places.slice(1, -1).map((p: any) => p.name) : undefined;
    openInGoogleMaps({ origin, destination, waypoints, query: itin?.destination || itin?.title });
  };

  const handleShare = async () => {
    try {
      const stops = places.map((p) => p.name).join(" → ");
      await Share.share({
        title: `${itin?.title ?? "Itinerary"} · Day ${activeDay + 1}`,
        message: `Check out my ${itin?.title ?? "trip"} itinerary on GST!\n\n${stops}`,
      });
    } catch {
      Alert.alert("Unable to share right now.");
    }
  };

  if (!itin && !isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
        <StatusBar style="auto" />
        <FieldHeader title="Map" />
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 32 }}>
          <View
            style={{
              width: 58, height: 58, borderRadius: 29, backgroundColor: C.skyBg,
              alignItems: "center", justifyContent: "center", marginBottom: 13,
            }}
          >
            <Icon name="map" size={26} color={C.sky} />
          </View>
          <Text style={{ fontSize: 15, fontFamily: font.bodyBold, color: C.navy, marginBottom: 4 }}>
            No itinerary selected
          </Text>
          <Text style={{ fontSize: 12, fontFamily: font.bodyMedium, color: C.muted, textAlign: "center" }}>
            Open a saved itinerary to see it on the map.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
        <StatusBar style="auto" />
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator color={C.coral} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />

      <FieldHeader
        title={`Day ${activeDay + 1}${day?.date ? ` · ${day.date}` : ""}`}
        sub={`${places.length} ${places.length === 1 ? "stop" : "stops"}${itin?.destination ? ` · ${itin.destination}` : ""}`}
        right={
          <View style={{ flexDirection: "row", gap: 6 }}>
            <HeaderAction icon="map" label="Google Maps" tone="solid" onPress={handleLaunchGoogleMaps} />
            <HeaderAction icon="send" onPress={handleShare} />
          </View>
        }
      />

      {/* Day selector */}
      {days.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0 }}
          contentContainerStyle={{ paddingHorizontal: space.lg, paddingVertical: 10, gap: 7 }}
        >
          {days.map((d, i) => {
            const on = i === activeDay;
            return (
              <TouchableOpacity
                key={i}
                activeOpacity={0.8}
                onPress={() => setActiveDay(i)}
                style={{
                  paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill,
                  backgroundColor: on ? C.coralBg : C.white,
                  borderWidth: 1, borderColor: on ? C.coral : C.border,
                }}
              >
                <Text
                  style={{
                    fontSize: 11,
                    fontFamily: on ? font.bodyBold : font.bodySemi,
                    color: on ? C.coralDark : C.muted,
                  }}
                >
                  Day {d.day ?? i + 1}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {/* The route */}
      <View style={{ paddingHorizontal: space.lg }}>
        <TouchableOpacity
          onPress={handleLaunchGoogleMaps}
          activeOpacity={0.92}
          style={{
            height: MAP_H, borderRadius: radius.xxl, overflow: "hidden",
            backgroundColor: "#E2E8F0", borderWidth: 1, borderColor: C.border,
          }}
        >
          {pins.length > 0 ? (
            <>
              {/* Background Google Maps projection vector grid */}
              <Svg width={mapW} height={MAP_H} style={{ position: "absolute", top: 0, left: 0 }}>
                {/* Lat/Long Grid lines */}
                <Path d={`M 0 45 L ${mapW} 45 M 0 95 L ${mapW} 95 M 0 145 L ${mapW} 145 M 0 195 L ${mapW} 195`} stroke="rgba(148, 163, 184, 0.4)" strokeWidth={1} strokeDasharray="4 4" />
                <Path d={`M ${mapW * 0.25} 0 L ${mapW * 0.25} ${MAP_H} M ${mapW * 0.5} 0 L ${mapW * 0.5} ${MAP_H} M ${mapW * 0.75} 0 L ${mapW * 0.75} ${MAP_H}`} stroke="rgba(148, 163, 184, 0.4)" strokeWidth={1} strokeDasharray="4 4" />

                {/* Route Path */}
                <Path
                  d={routePath}
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth={3.5}
                  strokeDasharray="6 4"
                  strokeLinecap="round"
                />
                {pins.map((p, i) => (
                  <React.Fragment key={p.id ?? i}>
                    <Circle cx={p.x} cy={p.y} r={16} fill="#1D4ED8" opacity={0.25} />
                    <Circle
                      cx={p.x}
                      cy={p.y}
                      r={12}
                      fill={i === 0 ? "#16A34A" : i === pins.length - 1 ? "#DC2626" : "#2563EB"}
                      stroke="#FFFFFF"
                      strokeWidth={2}
                    />
                  </React.Fragment>
                ))}
              </Svg>

              {/* Numbers and labels sit above the SVG so they stay tappable */}
              {pins.map((p, i) => (
                <View
                  key={p.id ?? i}
                  style={{
                    position: "absolute", left: p.x - 34, top: p.y - 12,
                    width: 68, alignItems: "center",
                  }}
                >
                  <View style={{ width: 24, height: 24, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: "#FFFFFF" }}>
                      {p.num}
                    </Text>
                  </View>
                  <View
                    style={{
                      marginTop: 3, backgroundColor: "rgba(255,255,255,0.92)", borderRadius: 6,
                      borderWidth: 1, borderColor: "rgba(0,0,0,0.15)",
                      paddingHorizontal: 6, paddingVertical: 2, maxWidth: 68,
                    }}
                  >
                    <Text
                      style={{ fontSize: 8, fontFamily: font.bodyBold, color: "#1E293B" }}
                      numberOfLines={1}
                    >
                      {String(p.name).split(" ")[0]}
                    </Text>
                  </View>
                </View>
              ))}

              {/* Google Maps projection badge & Launch pill */}
              <View
                style={{
                  position: "absolute", bottom: 8, left: 10, right: 10,
                  flexDirection: "row", justifyContent: "space-between", alignItems: "center",
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "rgba(255,255,255,0.9)", paddingHorizontal: 7, paddingVertical: 3, borderRadius: 5 }}>
                  <Icon name="globe" size={11} color="#2563EB" />
                  <Text style={{ fontSize: 9, fontFamily: font.bodyBold, color: "#334155" }}>Google Maps Projection</Text>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#2563EB", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
                  <Icon name="map" size={11} color="#FFFFFF" />
                  <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: "#FFFFFF" }}>Open in Google Maps App 🗺️</Text>
                </View>
              </View>
            </>
          ) : (
            <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 7 }}>
              <Icon name="map" size={24} color={C.sky} />
              <Text style={{ fontSize: 11.5, fontFamily: font.bodyMedium, color: C.muted }}>
                No stops on this day
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Read-only note */}
      <View
        style={{
          flexDirection: "row", alignItems: "center", gap: 8,
          marginHorizontal: space.lg, marginTop: 10,
          backgroundColor: C.white, borderRadius: radius.lg,
          borderWidth: 1, borderColor: C.border,
          borderLeftWidth: 3, borderLeftColor: C.sky,
          paddingHorizontal: 11, paddingVertical: 8,
        }}
      >
        <Icon name="eye" size={13} color={C.sky} weight="fill" />
        <Text style={{ flex: 1, fontSize: 10.5, lineHeight: 15, fontFamily: font.bodyMedium, color: C.muted }}>
          View only — to reorder or remove stops, go back to the itinerary.
        </Text>
      </View>

      {/* Stop list */}
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {places.length === 0 ? (
          <View style={{ alignItems: "center", padding: 28 }}>
            <Text style={{ fontSize: 12, fontFamily: font.bodyMedium, color: C.muted }}>
              No stops planned for this day.
            </Text>
          </View>
        ) : (
          <View style={{ paddingHorizontal: space.lg, paddingTop: 12, gap: 8 }}>
            {pins.map((stop, i) => (
              <Reveal key={stop.id ?? i} delay={motion.stagger * Math.min(i, 6) * 0.5}>
                <PressableScale
                  onPress={() =>
                    router.push({
                      pathname: "/(app)/personal/place-detail" as any,
                      params: { listingId: stop.listingId ?? "", name: stop.name ?? "" },
                    })
                  }
                  style={{
                    flexDirection: "row", alignItems: "center", gap: 11, padding: 11,
                    backgroundColor: C.white, borderRadius: radius.lg,
                    borderWidth: 1, borderColor: C.border,
                  }}
                >
                  <View
                    style={{
                      width: 26, height: 26, borderRadius: 13,
                      backgroundColor: i === 0 ? C.green : i === pins.length - 1 ? C.red : C.coral,
                      alignItems: "center", justifyContent: "center",
                    }}
                  >
                    <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: "#FFFFFF" }}>
                      {stop.num}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: C.text }} numberOfLines={1}>
                      {stop.name}
                    </Text>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 1 }}>
                      <Icon name="clock" size={10} color={t.faint} weight="fill" />
                      <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: C.muted }}>
                        {stop.time} · {stop.dur}
                      </Text>
                    </View>
                  </View>
                  {stop.travel ? (
                    <View
                      style={{
                        backgroundColor: C.cream2, borderRadius: radius.xs,
                        paddingHorizontal: 7, paddingVertical: 3,
                      }}
                    >
                      <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: C.muted }}>
                        {stop.travel}
                      </Text>
                    </View>
                  ) : null}
                </PressableScale>
              </Reveal>
            ))}
          </View>
        )}
        <View style={{ height: 24 }} />
      </ScrollView>

      {/* Bottom bar */}
      <View
        style={{
          flexDirection: "row", gap: 8, padding: 12,
          backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.border,
        }}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          activeOpacity={0.8}
          style={{
            flexDirection: "row", alignItems: "center", gap: 6,
            borderWidth: 1, borderColor: C.border, borderRadius: radius.md,
            paddingHorizontal: 14, paddingVertical: 12,
          }}
        >
          <Icon name="back" size={13} color={C.text} weight="bold" />
          <Text style={{ fontSize: 12, fontFamily: font.bodySemi, color: C.text }}>Back</Text>
        </TouchableOpacity>
        <PressableScale
          onPress={handleLaunchGoogleMaps}
          style={{
            flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7,
            backgroundColor: "#2563EB", borderRadius: radius.md, paddingVertical: 12,
          }}
        >
          <Icon name="map" size={14} color="#FFFFFF" weight="fill" />
          <Text style={{ fontSize: 12.5, fontFamily: font.bodyBold, color: "#FFFFFF" }}>
            Google Maps 🗺️
          </Text>
        </PressableScale>
        <PressableScale
          onPress={handleShare}
          style={{
            flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6,
            backgroundColor: C.coral, borderRadius: radius.md, paddingHorizontal: 16, paddingVertical: 12,
          }}
        >
          <Icon name="send" size={14} color={t.onAccent} weight="fill" />
          <Text style={{ fontSize: 12.5, fontFamily: font.bodyBold, color: t.onAccent }}>
            Share
          </Text>
        </PressableScale>
      </View>
    </SafeAreaView>
  );
}
