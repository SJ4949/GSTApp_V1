// Profile, in the Fieldnotes voice.
//
// The pitch page keeps the shape: cover photo, avatar overlapping it, then
// numbers worth bragging about, then the travel map drawn as a dotted route —
// the same dotted line the Plan trail uses, so "a journey" reads the same way
// on both screens. Every section the screen had is still here, in order.

import CachedImage from "@/components/CachedImage";
import { ContourBackdrop } from "@/components/ui/ContourBackdrop";
import { Icon, IconName } from "@/components/ui/Icon";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHead } from "@/components/ui/SectionHead";
import {
  useGetDiaryEntriesQuery,
  useGetMyBookingsQuery,
  useGetProfileQuery,
  useGetUserPhotosQuery,
} from "@/store/apiSlice";
import { selectCurrentUser } from "@/store/authSlice";
import { useAppSelector } from "@/store/hooks";
import { font, motion, radius, space, useTheme } from "@/theme";
import { router } from "expo-router";
import { openInGoogleMaps } from "@/lib/mapsHelper";
import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, useWindowDimensions, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

const LISTING_ICON: Record<string, IconName> = {
  hotel: "hotel", trek_guide: "trek_guide", adventure_activity: "adventure_activity",
  taxi_driver: "taxi_driver", travel_agent: "travel_agent", gear_apparel: "gear_apparel",
  ride_rental: "ride_rental",
};

/** Icons for the travel-style chips; anything unmapped gets a compass. */
const INTEREST_ICON: Record<string, IconName> = {
  "motorcycle touring": "ride_rental", "high-altitude trekking": "trek_guide",
  "trail running": "adventure_activity", astrophotography: "camera",
  trekking: "trek_guide", photography: "camera", nature: "tree",
  cultural: "globe", beach: "sun", adventure: "adventure_activity",
  camping: "tent", food: "restaurant",
};

/**
 * Rough positions on the subcontinent, 0–1 of the panel. Only used to lay the
 * route out; the numbers are the same ones the old pin map used.
 */
const CITY_POS: Record<string, { x: number; y: number }> = {
  "spiti valley": { x: 0.42, y: 0.20 },
  ladakh: { x: 0.44, y: 0.12 },
  coorg: { x: 0.40, y: 0.78 },
  manali: { x: 0.40, y: 0.22 },
  goa: { x: 0.32, y: 0.62 },
  hampi: { x: 0.44, y: 0.68 },
  varanasi: { x: 0.58, y: 0.40 },
  jaipur: { x: 0.40, y: 0.34 },
  rishikesh: { x: 0.48, y: 0.24 },
  shimla: { x: 0.44, y: 0.22 },
};
const FALLBACK_POS = [
  { x: 0.36, y: 0.30 }, { x: 0.52, y: 0.48 }, { x: 0.38, y: 0.58 },
  { x: 0.50, y: 0.72 }, { x: 0.46, y: 0.40 },
];

function asArray(v: any): any[] {
  if (Array.isArray(v)) return v;
  if (typeof v === "string") { try { const p = JSON.parse(v); return Array.isArray(p) ? p : []; } catch { return []; } }
  return [];
}
function fmtMonthYear(d?: string) {
  if (!d) return "";
  return new Date(d).toLocaleDateString("en-IN", { month: "short", year: "numeric" });
}
function compact(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

export default function PersonalProfileScreen({
  onNavigate, onOpenMore, onViewAllPhotos, onOpenCollection,
}: {
  onNavigate: (s: string, params?: any) => void;
  onOpenMore: () => void;
  onViewAllPhotos?: () => void;
  onOpenCollection?: (id: string) => void;
}) {
  const { t } = useTheme();
  const { width } = useWindowDimensions();
  const authUser = useAppSelector(selectCurrentUser);
  // Fresh, full persona from the server (the cached login user predates the
  // profile fields, so prefer the /profile response when available).
  const { data: profileData } = useGetProfileQuery();
  const user: any = profileData?.data ?? authUser ?? {};

  const [coverFailed, setCoverFailed] = useState(false);

  const name = user?.name ?? "Traveller";
  const username = user?.username ?? "traveller";
  const location = [user?.city, user?.state].filter(Boolean).join(", ");
  const bio = user?.bio ?? "";
  const interests = asArray(user?.interests);
  const favDestinations = asArray(user?.favoriteDestinations);
  const followers = user?.followers ?? 0;
  const following = user?.following ?? 0;
  const mangoScore = user?.mangoScore ?? 0;

  const { data: bookingsData } = useGetMyBookingsQuery();
  const allBookings: any[] = bookingsData?.data?.items ?? [];
  const completedBookings = allBookings.filter((b: any) => b.status === "completed");
  // Trips completed comes from the persona; fall back to the booking count.
  const tripCount = user?.tripsCompleted ?? allBookings.length;

  const tripHistory = completedBookings.slice(0, 3).map((b: any) => ({
    id: b.id,
    icon: LISTING_ICON[b.listingType] ?? ("travel_agent" as IconName),
    title: `${b.listingTitle} · ${new Date(b.checkIn).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}`,
    sub: `${Math.max(1, Math.ceil((new Date(b.checkOut).getTime() - new Date(b.checkIn).getTime()) / 86400000))} days · ${b.guests} guest${b.guests > 1 ? "s" : ""}`,
  }));

  // Photos & trip collections from the shared photo gallery.
  const { data: photosData } = useGetUserPhotosQuery();
  const userPhotos: any[] = photosData?.data?.photos ?? [];
  const photoTrips: any[] = photosData?.data?.trips ?? [];
  const collections = photoTrips.map((tr: any) => {
    const tripPhotos = userPhotos.filter((p: any) => p.tripId === tr.id);
    return {
      id: tr.id,
      name: tr.name,
      date: fmtMonthYear(tr.createdAt),
      count: tripPhotos.length,
      cover: tripPhotos.find((p: any) => p.url)?.url ?? null,
    };
  });

  // Travel diary / experiences.
  const { data: diaryData } = useGetDiaryEntriesQuery();
  const diaryEntries: any[] = diaryData?.data ?? [];

  // Travel-map stops from favourite destinations, in order.
  const stops = favDestinations.slice(0, 6).map((dest: string, i: number) => {
    const pos = CITY_POS[String(dest).toLowerCase()] ?? FALLBACK_POS[i % FALLBACK_POS.length];
    return { city: String(dest), ...pos };
  });

  const COVER_H = 132;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.ground }} showsVerticalScrollIndicator={false}>
      {/* ── Cover ── */}
      <View style={{ height: COVER_H, backgroundColor: t.imagePlaceholder }}>
        {user?.coverUrl && !coverFailed ? (
          <CachedImage
            uri={user.coverUrl}
            style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }}
            onError={() => setCoverFailed(true)}
          />
        ) : (
          // No cover uploaded — the contour ground, never a blank slab.
          <ContourBackdrop width={width} height={COVER_H} />
        )}
        <View
          style={{
            position: "absolute", left: 0, right: 0, bottom: 0, height: 72,
            backgroundColor: "rgba(10,18,14,0.42)",
          }}
        />
        <TouchableOpacity
          onPress={onOpenMore}
          activeOpacity={0.8}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={{
            position: "absolute", top: 10, right: 12,
            width: 34, height: 34, borderRadius: 17,
            backgroundColor: "rgba(10,18,14,0.45)",
            alignItems: "center", justifyContent: "center",
          }}
        >
          <Icon name="settings" size={17} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* ── Identity ── */}
      <View style={{ paddingHorizontal: space.lg }}>
        <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 11, marginTop: -28 }}>
          <View
            style={{
              width: 66, height: 66, borderRadius: 33,
              borderWidth: 3, borderColor: t.ground,
              backgroundColor: t.accentDim, overflow: "hidden",
              alignItems: "center", justifyContent: "center",
            }}
          >
            {user?.avatarUrl ? (
              <CachedImage uri={user.avatarUrl} style={{ width: 60, height: 60, borderRadius: 30 }} />
            ) : (
              <Text style={{ fontSize: 22, fontFamily: font.bodyBold, color: t.heading }}>
                {String(name).trim().charAt(0).toUpperCase()}
              </Text>
            )}
          </View>
          <View style={{ flex: 1, paddingBottom: 5 }}>
            <Text style={{ fontSize: 17, fontFamily: font.bodyBold, color: t.text, letterSpacing: -0.4 }}>
              {name}
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 1 }}>
              <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: t.muted }}>
                @{username}
              </Text>
              {location ? (
                <>
                  <Icon name="mappin" size={10} color={t.faint} weight="fill" />
                  <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: t.muted }} numberOfLines={1}>
                    {location}
                  </Text>
                </>
              ) : null}
            </View>
          </View>
        </View>

        {bio ? (
          <Text style={{ fontSize: 12, lineHeight: 18, fontFamily: font.body, color: t.text, marginTop: 11 }}>
            {bio}
          </Text>
        ) : null}

        {interests.length > 0 && (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 11 }}>
            {interests.map((tag: string) => (
              <View
                key={tag}
                style={{
                  flexDirection: "row", alignItems: "center", gap: 5,
                  backgroundColor: t.surface, borderRadius: radius.pill,
                  borderWidth: 1, borderColor: t.line,
                  paddingHorizontal: 9, paddingVertical: 4.5,
                }}
              >
                <Icon
                  name={INTEREST_ICON[String(tag).toLowerCase()] ?? "explore"}
                  size={11}
                  color={t.accent}
                  weight="fill"
                />
                <Text style={{ fontSize: 10.5, fontFamily: font.bodyMedium, color: t.text }}>{tag}</Text>
              </View>
            ))}
          </View>
        )}

        {/* ── Four numbers worth bragging about ── */}
        <View style={{ flexDirection: "row", gap: 7, marginTop: 14 }}>
          {[
            { val: compact(followers), label: "Followers" },
            { val: compact(following), label: "Following" },
            { val: String(tripCount), label: "Trips" },
            { val: String(mangoScore), label: "Mango", accent: true },
          ].map((stat) => (
            <View
              key={stat.label}
              style={{
                flex: 1, alignItems: "center", paddingVertical: 9, paddingHorizontal: 4,
                backgroundColor: t.surface, borderRadius: radius.lg,
                borderWidth: 1, borderColor: t.line,
              }}
            >
              <Text
                style={{
                  fontSize: 17, fontFamily: font.bodyBold,
                  color: stat.accent ? t.heading : t.text,
                  fontVariant: ["tabular-nums"], letterSpacing: -0.4,
                }}
              >
                {stat.val}
              </Text>
              <Text
                style={{
                  fontSize: 9, fontFamily: font.bodyBold, letterSpacing: 1.1,
                  textTransform: "uppercase", color: t.faint, marginTop: 2,
                }}
              >
                {stat.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* ── Travel map: the route, dotted like the Plan trail ── */}
      <Reveal delay={motion.stagger}>
        <SectionHead icon="map" title="My travel map" action="Full map" onAction={() => onNavigate("saved-itineraries")} />
        <View style={{ paddingHorizontal: space.lg }}>
          <RouteMap stops={stops} width={width - space.lg * 2} />
        </View>
      </Reveal>

      {/* ── Trip history ── */}
      {tripHistory.length > 0 && (
        <Reveal delay={motion.stagger * 2}>
          <SectionHead icon="check" title="Trip history" action="All trips" onAction={() => onNavigate("saved-itineraries")} />
          <View style={{ paddingHorizontal: space.lg, gap: 8 }}>
            {tripHistory.map((trip: any) => (
              <TouchableOpacity
                key={trip.id}
                activeOpacity={0.85}
                onPress={() => onNavigate("itinerary", { id: trip.id })}
                style={{
                  flexDirection: "row", alignItems: "center", gap: 10, padding: 11,
                  backgroundColor: t.surface, borderRadius: radius.lg,
                  borderWidth: 1, borderColor: t.line,
                }}
              >
                <View
                  style={{
                    width: 32, height: 32, borderRadius: radius.sm,
                    backgroundColor: t.accentDim, alignItems: "center", justifyContent: "center",
                  }}
                >
                  <Icon name={trip.icon} size={17} color={t.accent} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: t.text }} numberOfLines={1}>
                    {trip.title}
                  </Text>
                  <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>
                    {trip.sub}
                  </Text>
                </View>
                <View
                  style={{
                    flexDirection: "row", alignItems: "center", gap: 4,
                    backgroundColor: t.okDim, borderRadius: radius.pill,
                    paddingHorizontal: 8, paddingVertical: 3.5,
                  }}
                >
                  <Icon name="check" size={10} color={t.ok} weight="bold" />
                  <Text style={{ fontSize: 9.5, fontFamily: font.bodyBold, color: t.ok }}>Completed</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </Reveal>
      )}

      {/* ── Photos ── */}
      <Reveal delay={motion.stagger * 3}>
        <SectionHead icon="camera" title="Photos" action="View all" onAction={() => onViewAllPhotos?.()} />
        {userPhotos.length === 0 ? (
          <EmptyPanel
            icon="camera"
            title="No photos yet"
            sub="Photos you add to a trip show up here."
            cta="Add photos"
            onPress={() => onViewAllPhotos?.()}
          />
        ) : (
          <View style={{ flexDirection: "row", flexWrap: "wrap", paddingHorizontal: space.lg, gap: 3 }}>
            {userPhotos.slice(0, 9).map((photo: any) => (
              <TouchableOpacity
                key={photo.id}
                activeOpacity={0.85}
                onPress={onViewAllPhotos}
                style={{
                  width: "32.6%", aspectRatio: 1, borderRadius: radius.sm,
                  overflow: "hidden", backgroundColor: t.imagePlaceholder,
                  alignItems: "center", justifyContent: "center",
                }}
              >
                <CachedImage
                  uri={photo.url}
                  style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }}
                  fallback={<Icon name="image" size={20} color={t.faint} />}
                />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </Reveal>

      {/* ── Collections by trip ── */}
      <Reveal delay={motion.stagger * 4}>
        <SectionHead icon="image" title="Collections by trip" action="All" onAction={() => onViewAllPhotos?.()} />
        {collections.length === 0 ? (
          <EmptyPanel
            icon="image"
            title="No collections yet"
            sub="Group your photos by trip to build a collection."
            cta="Start one"
            onPress={() => onViewAllPhotos?.()}
          />
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={122}
            decelerationRate="fast"
            contentContainerStyle={{ paddingHorizontal: space.lg, gap: 10, paddingBottom: 4 }}
          >
            {collections.map((col) => (
              <TouchableOpacity
                key={col.id}
                activeOpacity={0.85}
                onPress={() => onOpenCollection?.(col.id)}
                style={{ width: 112 }}
              >
                <View
                  style={{
                    width: 112, height: 112, borderRadius: radius.lg,
                    overflow: "hidden", backgroundColor: t.imagePlaceholder,
                    alignItems: "center", justifyContent: "center",
                  }}
                >
                  <CachedImage
                    uri={col.cover}
                    style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }}
                    fallback={<Icon name="image" size={26} color={t.faint} />}
                  />
                  <View
                    style={{
                      position: "absolute", bottom: 6, right: 6,
                      flexDirection: "row", alignItems: "center", gap: 3,
                      backgroundColor: "rgba(10,18,14,0.62)", borderRadius: 6,
                      paddingHorizontal: 6, paddingVertical: 2.5,
                    }}
                  >
                    <Icon name="camera" size={9} color="#FFFFFF" weight="fill" />
                    <Text style={{ fontSize: 8.5, fontFamily: font.bodyBold, color: "#FFFFFF" }}>
                      {col.count}
                    </Text>
                  </View>
                </View>
                <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.text, marginTop: 5 }} numberOfLines={1}>
                  {col.name}
                </Text>
                {col.date ? (
                  <Text style={{ fontSize: 9.5, fontFamily: font.bodyMedium, color: t.muted }}>{col.date}</Text>
                ) : null}
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </Reveal>

      {/* ── Travel diary ── */}
      <Reveal delay={motion.stagger * 5}>
        <SectionHead
          icon="file"
          title="Travel diary"
          {...(diaryEntries.length > 0
            ? { action: "All entries", onAction: () => router.push("/(app)/personal/travel-diary" as any) }
            : {})}
        />
        {diaryEntries.length === 0 ? (
          <EmptyPanel
            icon="file"
            title="Start your travel diary"
            sub="Capture the moments that matter — stories, photos and memories from every trip."
            cta="Write your first entry"
            onPress={() => router.push("/(app)/personal/write-diary" as any)}
          />
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={200}
            decelerationRate="fast"
            contentContainerStyle={{ paddingHorizontal: space.lg, gap: 10, paddingBottom: 4 }}
          >
            {diaryEntries.map((entry: any) => (
              <TouchableOpacity
                key={entry.id}
                activeOpacity={0.85}
                onPress={() => router.push({ pathname: "/(app)/personal/write-diary" as any, params: { id: entry.id } })}
                style={{
                  width: 190, backgroundColor: t.surface, borderRadius: radius.xl,
                  borderWidth: 1, borderColor: t.line, overflow: "hidden",
                }}
              >
                <View style={{ height: 96, backgroundColor: t.imagePlaceholder, alignItems: "center", justifyContent: "center" }}>
                  <CachedImage
                    uri={entry.coverUrl}
                    style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }}
                    fallback={<Icon name="file" size={26} color={t.faint} />}
                  />
                  {entry.private && (
                    <View
                      style={{
                        position: "absolute", top: 7, right: 7,
                        flexDirection: "row", alignItems: "center", gap: 3,
                        backgroundColor: "rgba(10,18,14,0.6)", borderRadius: 6,
                        paddingHorizontal: 6, paddingVertical: 2.5,
                      }}
                    >
                      <Icon name="lock" size={9} color="#FFFFFF" weight="fill" />
                      <Text style={{ fontSize: 8.5, fontFamily: font.bodyBold, color: "#FFFFFF" }}>Private</Text>
                    </View>
                  )}
                </View>
                <View style={{ padding: 10 }}>
                  <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: t.text }} numberOfLines={1}>
                    {entry.title}
                  </Text>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 }}>
                    <Icon name="mappin" size={9} color={t.faint} weight="fill" />
                    <Text style={{ fontSize: 9.5, fontFamily: font.bodyMedium, color: t.muted }} numberOfLines={1}>
                      {entry.destination}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 10, lineHeight: 14, fontFamily: font.body, color: t.muted, marginTop: 5 }} numberOfLines={2}>
                    {entry.content}
                  </Text>
                  <View style={{ flexDirection: "row", gap: 11, marginTop: 8 }}>
                    <Stat icon="heart" value={entry.likes ?? 0} />
                    <Stat icon="eye" value={entry.reads ?? 0} />
                    <Stat icon="camera" value={entry.photoCount ?? 0} />
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </Reveal>

      {/* ── More ── */}
      <PressableScale
        onPress={onOpenMore}
        style={{
          marginHorizontal: space.lg, marginTop: 16, marginBottom: 20,
          flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7,
          paddingVertical: 12, borderRadius: radius.lg,
          backgroundColor: t.surface, borderWidth: 1, borderColor: t.line,
        }}
      >
        <Icon name="settings" size={15} color={t.muted} />
        <Text style={{ fontSize: 11.5, fontFamily: font.bodySemi, color: t.muted }}>
          Settings, AI usage &amp; more
        </Text>
        <Icon name="forward" size={13} color={t.muted} weight="bold" />
      </PressableScale>

      <View style={{ height: 80 }} />
    </ScrollView>
  );
}

/** Tiny icon + count pair used on the diary cards. */
function Stat({ icon, value }: { icon: IconName; value: number }) {
  const { t } = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
      <Icon name={icon} size={10} color={t.faint} weight="fill" />
      <Text style={{ fontSize: 9.5, fontFamily: font.bodyMedium, color: t.muted, fontVariant: ["tabular-nums"] }}>
        {value}
      </Text>
    </View>
  );
}

/**
 * The travel map. Rather than pins scattered on a flat blue rectangle, the
 * destinations are joined into a dashed route — first stop pine, last stop
 * vermilion, everything between marigold — over the sky wash.
 */
function RouteMap({ stops, width }: { stops: { city: string; x: number; y: number }[]; width: number }) {
  const { t } = useTheme();
  const H = 145;

  const handleOpenMaps = () => {
    const query = stops.map((s) => s.city).filter(Boolean).join(", ") || "India destinations";
    openInGoogleMaps({ query });
  };

  if (stops.length === 0) {
    return (
      <TouchableOpacity
        onPress={() => openInGoogleMaps({ query: "India tourist destinations" })}
        activeOpacity={0.88}
        style={{
          height: H, borderRadius: radius.xl, backgroundColor: "#E2E8F0",
          borderWidth: 1, borderColor: t.line,
          alignItems: "center", justifyContent: "center", gap: 6,
          overflow: "hidden",
        }}
      >
        <Icon name="map" size={22} color={t.accent} />
        <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: t.text }}>
          No destinations saved yet
        </Text>
        <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>
          Tap to explore Google Maps
        </Text>
      </TouchableOpacity>
    );
  }

  const pts = stops.map((s) => ({ ...s, px: s.x * width, py: s.y * (H - 35) + 18 }));
  const d = pts
    .map((p, i) => {
      if (i === 0) return `M${p.px.toFixed(1)} ${p.py.toFixed(1)}`;
      const prev = pts[i - 1];
      const cx = (prev.px + p.px) / 2;
      return `Q${cx.toFixed(1)} ${prev.py.toFixed(1)} ${p.px.toFixed(1)} ${p.py.toFixed(1)}`;
    })
    .join(" ");

  return (
    <TouchableOpacity
      onPress={handleOpenMaps}
      activeOpacity={0.9}
      style={{
        height: H, borderRadius: radius.xl, overflow: "hidden",
        backgroundColor: "#E2E8F0", borderWidth: 1, borderColor: t.line,
      }}
    >
      {/* Background vector map grid mimicking Google Maps terrain & projection */}
      <Svg width={width} height={H} style={{ position: "absolute", top: 0, left: 0 }}>
        {/* Lat/Long Grid lines */}
        <Path d={`M 0 35 L ${width} 35 M 0 75 L ${width} 75 M 0 115 L ${width} 115`} stroke="rgba(148, 163, 184, 0.35)" strokeWidth={1} strokeDasharray="3 3" />
        <Path d={`M ${width * 0.25} 0 L ${width * 0.25} ${H} M ${width * 0.5} 0 L ${width * 0.5} ${H} M ${width * 0.75} 0 L ${width * 0.75} ${H}`} stroke="rgba(148, 163, 184, 0.35)" strokeWidth={1} strokeDasharray="3 3" />

        {/* Route Path */}
        <Path d={d} fill="none" stroke="#2563EB" strokeWidth={3} strokeDasharray="6 4" strokeLinecap="round" />
        
        {pts.map((p, i) => (
          <React.Fragment key={p.city}>
            <Circle cx={p.px} cy={p.py} r={7} fill="#1D4ED8" opacity={0.25} />
            <Circle cx={p.px} cy={p.py} r={4.5} fill={i === 0 ? "#16A34A" : i === pts.length - 1 ? "#DC2626" : "#2563EB"} stroke="#FFFFFF" strokeWidth={1.5} />
          </React.Fragment>
        ))}
      </Svg>

      {/* City Markers */}
      {pts.map((p) => (
        <View
          key={p.city}
          style={{
            position: "absolute",
            left: Math.max(4, Math.min(width - 74, p.px - 34)),
            top: Math.max(4, Math.min(H - 24, p.py + 7)),
            backgroundColor: "rgba(255,255,255,0.92)",
            borderRadius: 4, paddingHorizontal: 5, paddingVertical: 1.5,
            borderWidth: 0.5, borderColor: "rgba(0,0,0,0.15)",
            alignItems: "center",
          }}
        >
          <Text numberOfLines={1} style={{ fontSize: 8.5, fontFamily: font.bodyBold, color: "#1E293B" }}>
            {p.city}
          </Text>
        </View>
      ))}

      {/* Google Maps projection badge & Launch CTA */}
      <View
        style={{
          position: "absolute", bottom: 6, left: 8, right: 8,
          flexDirection: "row", justifyContent: "space-between", alignItems: "center",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "rgba(255,255,255,0.88)", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
          <Icon name="globe" size={10} color="#2563EB" />
          <Text style={{ fontSize: 8.5, fontFamily: font.bodyBold, color: "#475569" }}>Google Maps Projection</Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#2563EB", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 }}>
          <Icon name="map" size={10} color="#FFFFFF" />
          <Text style={{ fontSize: 9, fontFamily: font.bodyBold, color: "#FFFFFF" }}>Open in Google Maps 🗺️</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

/** Dashed panel for a section with nothing in it yet. */
function EmptyPanel({
  icon, title, sub, cta, onPress,
}: { icon: IconName; title: string; sub: string; cta: string; onPress: () => void }) {
  const { t } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      style={{
        marginHorizontal: space.lg, paddingVertical: 22, paddingHorizontal: 22,
        borderRadius: radius.xl, backgroundColor: t.surface,
        borderWidth: 1, borderColor: t.line, borderStyle: "dashed",
        alignItems: "center", gap: 5,
      }}
    >
      <Icon name={icon} size={24} color={t.accent} />
      <Text style={{ fontSize: 12.5, fontFamily: font.bodyBold, color: t.text }}>{title}</Text>
      <Text
        style={{ fontSize: 10.5, lineHeight: 15, fontFamily: font.bodyMedium, color: t.muted, textAlign: "center" }}
      >
        {sub}
      </Text>
      <View
        style={{
          marginTop: 8, backgroundColor: t.accent, borderRadius: radius.pill,
          paddingHorizontal: 16, paddingVertical: 8,
        }}
      >
        <Text style={{ fontSize: 11, fontFamily: font.bodyBold, color: t.onAccent }}>{cta}</Text>
      </View>
    </PressableScale>
  );
}
