import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Share, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useDeleteItineraryMutation,
  useGetItinerariesQuery,
  useGetItineraryByIdQuery,
  useGetMyBookingsQuery,
  useUpdateItineraryMutation,
} from "@/store/apiSlice";
import { useFieldColors } from "./tokens";
import { FieldHeader, HeaderAction } from "@/components/ui/FieldHeader";
import { DataIcon } from "@/components/ui/DataIcon";
import { Icon } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { font, radius, space, useTheme } from "@/theme";

// `listingId` is only present when a stop was picked from a real listing;
// AI-generated stops carry just a name.
type Place = { id: string; emoji?: string; name: string; time: string; dur: string; bg: string; travel: string | null; listingId?: string };
type Day = { day: number; date: string; sub: string; places: Place[] };


export default function ItineraryScreen() {
  const C = useFieldColors();
  const { t } = useTheme();

  // Colour-bearing constants live in the component so they follow the
  // active theme (they were module-level literals before).
  const BG_CYCLE = [C.blueBg, C.amberMid, C.greenBg, C.coralBg, C.lilacBg, C.cream2];

  const { id: paramId } = useLocalSearchParams<{ id?: string }>();
  const { data: listData, isLoading: isListLoading, refetch: refetchList } = useGetItinerariesQuery();
  const { data: bookingsData, isLoading: isBookingsLoading } = useGetMyBookingsQuery();
  const [deleteItinerary, { isLoading: deleting }] = useDeleteItineraryMutation();

  const itineraries: any[] = useMemo(() => (Array.isArray(listData?.data) ? listData.data : []), [listData]);
  const bookings: any[] = useMemo(() => (Array.isArray(bookingsData?.data?.items) ? bookingsData.data.items : []), [bookingsData]);

  // Find exact saved itinerary match if paramId matches an itinerary
  const savedMatch = useMemo(() => {
    if (!paramId) return itineraries[0];
    return itineraries.find((i) => String(i.id) === String(paramId));
  }, [paramId, itineraries]);

  // Find booking match if paramId matches a booking ID
  const bookingMatch = useMemo(() => {
    if (!paramId) return null;
    return bookings.find((b) => String(b.id) === String(paramId));
  }, [paramId, bookings]);

  // Determine if paramId is a booking ID
  const isBookingId = useMemo(() => {
    if (!paramId) return false;
    return paramId.startsWith("uuid-bkg") || !!bookingMatch;
  }, [paramId, bookingMatch]);

  const activeFetchId = isBookingId ? "" : (paramId || "");

  const { data: itemData, isLoading: isItemLoading } = useGetItineraryByIdQuery(activeFetchId, { skip: !activeFetchId });
  const [updateItinerary, { isLoading: saving }] = useUpdateItineraryMutation();

  // Dynamically generate an itinerary object if viewing a booking
  const bookingItin = useMemo(() => {
    if (!bookingMatch) return null;
    const b = bookingMatch;
    const checkInStr = b.checkIn ? new Date(b.checkIn).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "";
    const checkOutStr = b.checkOut ? new Date(b.checkOut).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "";
    return {
      id: b.id,
      title: b.listingTitle || "Trip Itinerary",
      destination: b.city || b.listingTitle || "Destination",
      emoji: "📍",
      heroColor: "#1a3a5c",
      status: b.status || "upcoming",
      dates: checkInStr && checkOutStr ? `${checkInStr} – ${checkOutStr}` : "Upcoming Trip",
      budget: b.totalAmount ? `₹${Number(b.totalAmount).toLocaleString("en-IN")}` : "—",
      summary: `${b.status} · ${b.guests ?? 1} guest(s)`,
      days: [
        {
          day: 1,
          date: checkInStr || "Day 1",
          sub: "Arrival & Check-in",
          places: [
            { id: "b1", emoji: "🏨", name: `Check-in: ${b.listingTitle}`, time: "2:00 PM", dur: "1h", bg: C.blueBg, travel: null, listingId: b.listingId },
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
      partners: [],
      budgetBreakdown: b.totalAmount ? [["Total Paid / Est.", `₹${Number(b.totalAmount).toLocaleString("en-IN")}`]] : [],
    };
  }, [bookingMatch, C]);

  const fetchedItin = itemData?.data ?? itemData;
  const itin = useMemo(() => {
    if (fetchedItin && fetchedItin.id && (String(fetchedItin.id) === String(paramId) || !paramId)) return fetchedItin;
    if (savedMatch && String(savedMatch.id) === String(paramId)) return savedMatch;
    if (bookingItin && String(bookingItin.id) === String(paramId)) return bookingItin;
    if (!paramId && itineraries.length > 0) return itineraries[0];
    return null;
  }, [fetchedItin, savedMatch, bookingItin, paramId, itineraries]);

  const isLoading = Boolean(
    (activeFetchId && isItemLoading && !itin) ||
    (paramId && !itin && (isListLoading || isBookingsLoading)) ||
    (!paramId && isListLoading)
  );

  const [days, setDays] = useState<Day[]>([]);
  const [expanded, setExpanded] = useState<number[]>([1]);
  const [dirty, setDirty] = useState(false);

  // Hydrate local editable state once the itinerary loads. Parse days if string.
  useEffect(() => {
    if (itin?.days) {
      let rawDays = itin.days;
      if (typeof rawDays === "string" && rawDays.trim()) {
        try {
          rawDays = JSON.parse(rawDays);
        } catch {}
      }
      if (Array.isArray(rawDays)) {
        setDays(rawDays as Day[]);
        setDirty(false);
      }
    } else if (itin) {
      setDays([]);
    }
  }, [itin?.id, itin?.days]);

  const partners: any[] = useMemo(() => {
    let p = itin?.partners;
    if (typeof p === "string" && p.trim()) {
      try { p = JSON.parse(p); } catch {}
    }
    return Array.isArray(p) ? p : [];
  }, [itin?.partners]);

  const budgetRows: [string, string][] = useMemo(() => {
    let b = itin?.budgetBreakdown ?? itin?.budgets;
    if (typeof b === "string" && b.trim()) {
      try { b = JSON.parse(b); } catch {}
    }
    return Array.isArray(b) ? b : [];
  }, [itin?.budgetBreakdown, itin?.budgets]);

  const placeCount = useMemo(() => days.reduce((n, d) => n + d.places.length, 0), [days]);

  const handleShare = async () => {
    try {
      await Share.share({
        title: itin?.title ?? "My Itinerary",
        message: `Check out my ${itin?.title ?? "trip"} itinerary on GST!\n\n${itin?.destination ?? ""}${itin?.dates ? ` · ${itin.dates}` : ""} · ${placeCount} places${itin?.budget ? ` · ${itin.budget} est.` : ""}`,
      });
    } catch {
      Alert.alert("Unable to share right now.");
    }
  };

  const handleDeleteItinerary = () => {
    if (!itin?.id) return;
    Alert.alert(
      "Delete Itinerary",
      `Are you sure you want to delete "${itin.title ?? "this itinerary"}"? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              if (itin.id.startsWith("uuid-itin")) {
                await deleteItinerary(itin.id).unwrap();
                await refetchList();
              }
              Alert.alert("Deleted", "Itinerary has been deleted.");
              router.back();
            } catch (e: any) {
              Alert.alert("Delete failed", e?.data?.error ?? "Unable to delete itinerary.");
            }
          },
        },
      ]
    );
  };

  const handleAddStop = (dayNum: number) => {
    setDays((prev) =>
      prev.map((d) =>
        d.day === dayNum
          ? { ...d, places: [...d.places, { id: `new_${Date.now()}`, name: "New stop", time: "Tap to plan", dur: "1h", bg: BG_CYCLE[d.places.length % BG_CYCLE.length], travel: null }] }
          : d
      )
    );
    setDirty(true);
  };

  const removePlace = (dayNum: number, placeId: string) => {
    Alert.alert("Remove stop", "Remove this stop from your itinerary?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          setDays((prev) => prev.map((d) => (d.day === dayNum ? { ...d, places: d.places.filter((p) => p.id !== placeId) } : d)));
          setDirty(true);
        },
      },
    ]);
  };

  const movePlace = (dayNum: number, index: number, direction: "up" | "down") => {
    setDays((prev) =>
      prev.map((d) => {
        if (d.day !== dayNum) return d;
        const places = [...d.places];
        const target = direction === "up" ? index - 1 : index + 1;
        if (target < 0 || target >= places.length) return d;
        [places[index], places[target]] = [places[target], places[index]];
        return { ...d, places };
      })
    );
    setDirty(true);
  };

  const save = async () => {
    if (!itin?.id || saving) return;
    try {
      await updateItinerary({ id: itin.id, body: { days, places: placeCount } }).unwrap();
      setDirty(false);
      Alert.alert("Saved", "Your itinerary changes have been saved.");
    } catch (e: any) {
      Alert.alert("Save failed", e?.data?.error ?? "Please try again.");
    }
  };

  // ── No itinerary found fallback ─────────────────────────────────────────────
  if (!itin && !isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
        <StatusBar style="auto" />
        <FieldHeader title="Itinerary" />
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 32 }}>
          <View
            style={{
              width: 58, height: 58, borderRadius: 29, backgroundColor: C.coralBg,
              alignItems: "center", justifyContent: "center", marginBottom: 13,
            }}
          >
            <Icon name="map" size={26} color={C.coral} />
          </View>
          <Text style={{ fontSize: 15, fontFamily: font.bodyBold, color: C.navy, marginBottom: 5 }}>
            No itinerary selected
          </Text>
          <Text
            style={{
              fontSize: 12, lineHeight: 18, fontFamily: font.bodyMedium,
              color: C.muted, textAlign: "center", marginBottom: 20,
            }}
          >
            Build a new plan or open one from your saved itineraries.
          </Text>
          <PressableScale
            onPress={() => router.replace("/(app)/personal/ai-planner" as any)}
            style={{
              flexDirection: "row", alignItems: "center", gap: 7,
              backgroundColor: C.coral, borderRadius: radius.pill,
              paddingHorizontal: 20, paddingVertical: 11,
            }}
          >
            <Icon name="sparkle" size={14} color={t.onAccent} weight="fill" />
            <Text style={{ fontSize: 12.5, fontFamily: font.bodyBold, color: t.onAccent }}>Plan a trip</Text>
          </PressableScale>
        </View>
      </SafeAreaView>
    );
  }

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}><ActivityIndicator color={C.coral} /></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.cream }} edges={["top", "bottom"]}>
      <StatusBar style="auto" />

      <FieldHeader
        title={itin?.title ?? "Itinerary"}
        sub={itin?.summary || "Tap a day to customise"}
        right={
          <View style={{ flexDirection: "row", gap: 6 }}>
            <HeaderAction icon="trash" tone="quiet" onPress={handleDeleteItinerary} />
            <HeaderAction icon="send" onPress={handleShare} />
          </View>
        }
      />

      {/* Budget — the one figure worth a dark panel */}
      {(itin?.budget || budgetRows.length > 0) && (
        <View style={{ paddingHorizontal: space.lg, paddingTop: 12 }}>
          <View style={{ backgroundColor: C.ink, borderRadius: radius.xl, padding: 14 }}>
            <Text
              style={{
                fontSize: 9.5, fontFamily: font.bodyBold, letterSpacing: 1.2,
                textTransform: "uppercase", color: "rgba(255,255,255,0.55)", marginBottom: 4,
              }}
            >
              Estimated total budget
            </Text>
            <Text
              style={{
                fontSize: 24, fontFamily: font.bodyBold, color: C.amber,
                fontVariant: ["tabular-nums"], letterSpacing: -0.5,
                marginBottom: budgetRows.length ? 9 : 0,
              }}
            >
              {itin?.budget ?? "—"}
            </Text>
            {budgetRows.map(([cat, val]) => (
              <View
                key={cat}
                style={{
                  flexDirection: "row", justifyContent: "space-between", paddingVertical: 5,
                  borderBottomWidth: 1, borderBottomColor: "rgba(255,255,255,0.08)",
                }}
              >
                <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: "rgba(255,255,255,0.6)" }}>
                  {cat}
                </Text>
                <Text
                  style={{
                    fontSize: 10.5, fontFamily: font.bodyBold, color: "#FFFFFF",
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {val}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <ScrollView style={{ flex: 1, backgroundColor: C.cream }} showsVerticalScrollIndicator={false}>

        {/* AI-matched partners */}
        {partners.length > 0 && (
          <>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Icon name="handshake" size={13} color={C.coralDark} weight="fill" />
                <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: C.navy }}>AI-matched partners</Text>
              </View>
              <TouchableOpacity onPress={() => router.push({ pathname: "/(app)/personal/search-discover", params: { tab: "3", location: itin?.destination ?? "" } })}>
                <Text style={{ fontSize: 11, color: C.coral, fontWeight: "500" }}>All →</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, paddingBottom: 10 }}>
              {partners.map((p, i) => (
                <TouchableOpacity
                  key={`${p.name}-${i}`}
                  onPress={() => router.push(p.listingId ? { pathname: "/(app)/personal/place-detail", params: { listingId: p.listingId } } : "/(app)/personal/place-detail")}
                  style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 10, minWidth: 124 }}
                >
                  <View style={{ marginBottom: 4 }}>
                    {p.emoji
                      ? <DataIcon glyph={p.emoji} size={18} color={C.coral} />
                      : <Icon name="mappin" size={17} color={C.coral} weight="fill" />}
                  </View>
                  <Text style={{ fontSize: 10, fontWeight: "600", color: C.text }}>{p.name}</Text>
                  <Text style={{ fontSize: 9, color: C.muted }}>{p.type}</Text>
                  <Text style={{ fontSize: 9, color: C.coral, marginTop: 3, fontWeight: "500" }}>View →</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        )}

        {/* Day cards */}
        {days.length === 0 ? (
          <View style={{ alignItems: "center", padding: 32 }}>
            <Icon name="edit" size={30} color={C.muted} />
            <Text style={{ fontSize: 12, color: C.muted, textAlign: "center" }}>This itinerary has no days yet.</Text>
          </View>
        ) : days.map((day) => {
          const isOpen = expanded.includes(day.day);
          return (
            <View key={day.day} style={{ marginHorizontal: 16, marginBottom: 10, backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 14, overflow: "hidden" }}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setExpanded((p) => (isOpen ? p.filter((d) => d !== day.day) : [...p, day.day]))}
                style={{ backgroundColor: C.ink, padding: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}
              >
                <View>
                  <Text style={{ fontSize: 12, fontWeight: "600", color: "#fff" }}>Day {day.day} · {day.date}</Text>
                  <Text style={{ fontSize: 9, color: "rgba(255,255,255,0.5)" }}>{day.sub}</Text>
                </View>
                {isOpen
                  ? (
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                      <Icon name="edit" size={10} color={C.amber} weight="fill" />
                      <Text style={{ fontSize: 10, fontFamily: font.bodyBold, color: C.amber }}>Edit day</Text>
                    </View>
                  )
                  : <Text style={{ fontSize: 12, color: "rgba(255,255,255,0.5)" }}>{day.places.length} places ›</Text>}
              </TouchableOpacity>

              {isOpen && day.places.map((place, i) => (
                <View key={place.id}>
                  <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 10, gap: 10 }}>
                    <View style={{ alignItems: "center", gap: 2 }}>
                      <TouchableOpacity onPress={() => movePlace(day.day, i, "up")} disabled={i === 0}
                        style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: i === 0 ? C.cream2 : C.lilacBg, alignItems: "center", justifyContent: "center" }}>
                        <Text style={{ fontSize: 10, color: i === 0 ? C.muted : C.lilac, lineHeight: 14 }}>▲</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => movePlace(day.day, i, "down")} disabled={i === day.places.length - 1}
                        style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: i === day.places.length - 1 ? C.cream2 : C.lilacBg, alignItems: "center", justifyContent: "center" }}>
                        <Text style={{ fontSize: 10, color: i === day.places.length - 1 ? C.muted : C.lilac, lineHeight: 14 }}>▼</Text>
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                      onPress={() =>
                        router.push({
                          pathname: "/(app)/personal/place-detail" as any,
                          params: { listingId: place.listingId ?? "", name: place.name ?? "" },
                        })
                      }
                      style={{ flexDirection: "row", alignItems: "center", flex: 1, gap: 10 }}
                      activeOpacity={0.7}
                    >
                      <View style={{ width: 34, height: 34, borderRadius: 9, backgroundColor: place.bg, alignItems: "center", justifyContent: "center" }}>
                        {place.emoji
                          ? <DataIcon glyph={place.emoji} size={16} color={C.coral} />
                          : <Icon name="mappin" size={15} color={C.coral} weight="fill" />}
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 11, fontWeight: "600", color: C.text }}>{place.name}</Text>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 }}>
                        <Icon name="clock" size={10} color={t.faint} weight="fill" />
                        <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: C.muted }}>{place.time}</Text>
                      </View>
                      </View>
                      <View style={{ backgroundColor: C.cream2, borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2 }}>
                        <Text style={{ fontSize: 9, color: C.muted }}>{place.dur}</Text>
                      </View>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => removePlace(day.day, place.id)} style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: "#FEE2E2", alignItems: "center", justifyContent: "center" }}>
                      <Icon name="close" size={12} color="#DC2626" weight="bold" />
                    </TouchableOpacity>
                  </View>

                  {place.travel && (
                    <View style={{ paddingLeft: 66, paddingVertical: 3, paddingRight: 12, backgroundColor: C.cream }}>
                      <Text style={{ fontSize: 9, color: C.muted }}>{place.travel}</Text>
                    </View>
                  )}
                </View>
              ))}

              {isOpen && (
                <TouchableOpacity onPress={() => handleAddStop(day.day)} style={{ flexDirection: "row", alignItems: "center", gap: 8, padding: 10, borderTopWidth: 1, borderTopColor: C.cream2 }}>
                  <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: C.lilac, borderStyle: "dashed", alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ fontSize: 14, color: C.lilac, lineHeight: 20 }}>+</Text>
                  </View>
                  <Text style={{ fontSize: 11, color: C.lilac, fontWeight: "500" }}>Add a place to Day {day.day}</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom bar */}
      <View style={{ flexDirection: "row", gap: 8, padding: 12, backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: C.border }}>
        <TouchableOpacity
          onPress={handleDeleteItinerary}
          disabled={deleting}
          style={{ borderWidth: 1.5, borderColor: "#FCA5A5", backgroundColor: "#FEF2F2", borderRadius: 10, paddingHorizontal: 13, paddingVertical: 11, alignItems: "center", justifyContent: "center" }}
        >
          {deleting ? <ActivityIndicator size="small" color="#DC2626" /> : <Icon name="trash" size={16} color="#DC2626" weight="bold" />}
        </TouchableOpacity>
        {dirty ? (
          <TouchableOpacity onPress={save} disabled={saving}
            style={{ flex: 1, backgroundColor: C.green, borderRadius: 10, padding: 12, alignItems: "center", flexDirection: "row", justifyContent: "center", gap: 6, opacity: saving ? 0.6 : 1 }}>
            {saving && <ActivityIndicator size="small" color="#fff" />}
            <Text style={{ fontSize: 12.5, fontFamily: font.bodyBold, color: t.onAccent }}>{saving ? "Saving…" : "Save changes"}</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={() => router.back()}
            style={{ borderWidth: 1.5, borderColor: C.border, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 11, alignItems: "center" }}>
            <Text style={{ fontSize: 12, fontWeight: "500", color: C.text }}>Back</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={() => router.push({ pathname: "/(app)/personal/map-view" as any, params: { id: itin?.id } })}
          style={{ flex: 1, backgroundColor: C.coral, borderRadius: 10, padding: 12, alignItems: "center" }}
          activeOpacity={0.85}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}>
            <Icon name="map" size={14} color={t.onAccent} weight="fill" />
            <Text style={{ fontSize: 12.5, fontFamily: font.bodyBold, color: t.onAccent }}>View on map</Text>
          </View>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
