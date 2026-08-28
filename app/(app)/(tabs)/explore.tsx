import CachedImage from "@/components/CachedImage";
import { GlassCard } from "@/components/ui/GlassCard";
import { GradientHeader } from "@/components/ui/GradientHeader";
import { Icon, IconName } from "@/components/ui/Icon";
import { NeonButton } from "@/components/ui/NeonButton";
import { PressableScale } from "@/components/ui/PressableScale";
import { Reveal } from "@/components/ui/Reveal";
import { SkeletonGroup } from "@/components/ui/Skeleton";
import { font, headerGradient, motion, radius, space, useTheme } from "@/theme";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useMemo, useState } from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useGetExploreListingsQuery } from "../../../store/apiSlice";

type ListingType =
  | "hotel"
  | "trek-guide"
  | "adventure-activity"
  | "taxi-driver"
  | "travel-agent"
  | "gear-apparel"
  | "ride-rental";

interface FilterTab {
  label: string;
  value: ListingType | "all";
  icon: IconName;
}

const FILTER_TABS: FilterTab[] = [
  { label: "All", value: "all", icon: "explore" },
  { label: "Hotels", value: "hotel", icon: "hotel" },
  { label: "Trek Guides", value: "trek-guide", icon: "trek_guide" },
  { label: "Adventures", value: "adventure-activity", icon: "adventure_activity" },
  { label: "Taxi", value: "taxi-driver", icon: "taxi_driver" },
  { label: "Agents", value: "travel-agent", icon: "travel_agent" },
  { label: "Gear", value: "gear-apparel", icon: "gear_apparel" },
  { label: "Rentals", value: "ride-rental", icon: "ride_rental" },
];

function typeLabel(t: string) {
  return t.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function starStr(r: number) {
  if (!r) return "";
  const full = Math.round(r);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function formatPrice(listing: any): string {
  const price =
    listing.pricePerNight ??
    listing.pricePerDay ??
    listing.basePrice ??
    listing.formData?.basePrice ??
    listing.formData?.pricePerNight ??
    listing.formData?.pricePerDay;
  if (!price) return "";
  return `₹${Number(price).toLocaleString("en-IN")}`;
}

function ListingCard({ listing, onPress }: { listing: any; onPress: () => void }) {
  const { t } = useTheme();
  const price = formatPrice(listing);
  const rating: number = listing.avgRating ?? listing.rating ?? 0;
  const reviewCount: number = listing.reviewCount ?? listing.totalReviews ?? 0;
  const isLive = listing.status === "live";
  const cover: string | null =
    Array.isArray(listing.images) && listing.images.length > 0 ? listing.images[0] : null;
  const typeIcon: IconName =
    FILTER_TABS.find((f) => f.value === listing.listingType)?.icon ?? "listings";

  return (
    <PressableScale haptic={false} onPress={onPress}>
      <GlassCard padded={false} style={{ marginBottom: 10, overflow: "hidden" }}>
        {/* Cover photo (falls back to the type icon on the placeholder tone) */}
        <View
          style={{
            height: 72,
            backgroundColor: t.imagePlaceholder,
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          <CachedImage
            uri={cover}
            style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }}
            fallback={<Icon name={typeIcon} size={30} color={t.accent} />}
          />
        </View>

        <View style={{ padding: 11 }}>
          {/* Name + type badge */}
          <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 6, marginBottom: 4 }}>
            <Text
              style={{
                flex: 1, fontSize: 12, fontFamily: font.bodyBold,
                color: t.text, lineHeight: 16,
              }}
              numberOfLines={2}
            >
              {listing.title ?? listing.name ?? "Untitled Listing"}
            </Text>
            <View
              style={{
                backgroundColor: t.accentDim,
                borderRadius: radius.sm,
                paddingHorizontal: 6,
                paddingVertical: 2,
              }}
            >
              <Text style={{ fontSize: 8, fontFamily: font.bodyBold, color: t.accent }}>
                {typeLabel(listing.listingType)}
              </Text>
            </View>
          </View>

          {/* Location */}
          {(listing.location || listing.city || listing.formData?.city) && (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 3, marginBottom: 4 }}>
              <Icon name="mappin" size={10} color={t.faint} />
              <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }} numberOfLines={1}>
                {listing.location ?? listing.city ?? listing.formData?.city}
              </Text>
            </View>
          )}

          {/* Rating + price row */}
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              {rating > 0 ? (
                <>
                  <Text style={{ fontSize: 9, color: t.warm }}>{starStr(Math.round(rating))}</Text>
                  <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.muted }}>
                    {rating.toFixed(1)} ({reviewCount})
                  </Text>
                </>
              ) : (
                <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: t.faint }}>
                  No reviews yet
                </Text>
              )}
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              {price ? (
                <Text
                  style={{
                    fontSize: 11.5, fontFamily: font.display, color: t.accent,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {price}
                </Text>
              ) : null}
              <View
                style={{
                  backgroundColor: isLive ? t.okDim : t.warmDim,
                  borderRadius: 6,
                  paddingHorizontal: 5,
                  paddingVertical: 2,
                }}
              >
                <Text
                  style={{
                    fontSize: 8, fontFamily: font.bodyBold,
                    color: isLive ? t.ok : t.warm,
                  }}
                >
                  {isLive ? "Live" : listing.status ?? "Draft"}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </GlassCard>
    </PressableScale>
  );
}

export default function ExploreScreen() {
  const router = useRouter();
  const { t } = useTheme();
  const [activeType, setActiveType] = useState<ListingType | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"rating" | "price_asc" | "price_desc">("rating");

  const queryArg = activeType === "all" ? { limit: 100 } : { limit: 100, type: activeType };
  const { data, isLoading, refetch } = useGetExploreListingsQuery(queryArg);

  const allListings: any[] = data?.data?.items ?? data?.data ?? [];

  const filtered = useMemo(() => {
    let list = allListings;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (l: any) =>
          (l.title ?? l.name ?? "").toLowerCase().includes(q) ||
          (l.location ?? l.city ?? l.formData?.city ?? "").toLowerCase().includes(q)
      );
    }
    return [...list].sort((a: any, b: any) => {
      if (sortBy === "rating") return (b.avgRating ?? 0) - (a.avgRating ?? 0);
      const aP =
        a.pricePerNight ?? a.pricePerDay ?? a.basePrice ?? a.formData?.basePrice ?? 0;
      const bP =
        b.pricePerNight ?? b.pricePerDay ?? b.basePrice ?? b.formData?.basePrice ?? 0;
      return sortBy === "price_asc" ? aP - bP : bP - aP;
    });
  }, [allListings, searchQuery, sortBy]);

  const liveCount = filtered.filter((l: any) => l.status === "live").length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#101A30" }} edges={["top"]}>
      <StatusBar style="light" />
      <View style={{ flex: 1, backgroundColor: t.ground }}>

      {/* ── Header ── */}
      <GradientHeader safeTop={false}>
        <View
          style={{
            flexDirection: "row", alignItems: "center",
            justifyContent: "space-between", marginBottom: 10,
          }}
        >
          <View>
            <Text style={{ fontSize: 18, fontFamily: font.display, color: headerGradient.text }}>
              Explore Market
            </Text>
            <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: headerGradient.subText }}>
              {isLoading ? "Loading…" : `${liveCount} live listing${liveCount !== 1 ? "s" : ""} found`}
            </Text>
          </View>
          <PressableScale
            haptic={false}
            onPress={() => refetch()}
            style={{
              backgroundColor: "rgba(151,178,255,0.14)",
              borderRadius: radius.sm, padding: 7,
            }}
          >
            <Icon name="refresh" size={15} color={headerGradient.text} />
          </PressableScale>
        </View>

        {/* Search bar */}
        <View
          style={{
            flexDirection: "row", alignItems: "center",
            backgroundColor: "rgba(151,178,255,0.12)",
            borderRadius: radius.md, paddingHorizontal: 10, paddingVertical: 8, gap: 8,
          }}
        >
          <Icon name="search" size={13} color={headerGradient.subText} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by name or location…"
            placeholderTextColor="rgba(233,238,249,0.4)"
            style={{ flex: 1, fontSize: 12, fontFamily: font.bodyMedium, color: "#fff", paddingVertical: 0 }}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Icon name="close" size={12} color={headerGradient.subText} />
            </TouchableOpacity>
          ) : null}
        </View>
      </GradientHeader>

      {/* ── Type filter tabs ── */}
      <View style={{ backgroundColor: t.surface, borderBottomWidth: 1, borderBottomColor: t.lineSoft }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 8, gap: 6 }}
        >
          {FILTER_TABS.map((tab) => {
            const isActive = activeType === tab.value;
            return (
              <TouchableOpacity
                key={tab.value}
                onPress={() => setActiveType(tab.value)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 4,
                  paddingHorizontal: 11,
                  paddingVertical: 5,
                  borderRadius: radius.pill,
                  backgroundColor: isActive ? t.accent : t.glass,
                  borderWidth: 1,
                  borderColor: isActive ? t.accent : t.line,
                }}
              >
                <Icon
                  name={tab.icon}
                  size={12}
                  color={isActive ? t.onAccent : t.muted}
                  weight={isActive ? "fill" : "duotone"}
                />
                <Text
                  style={{
                    fontSize: 10,
                    fontFamily: isActive ? font.bodyBold : font.bodyMedium,
                    color: isActive ? t.onAccent : t.muted,
                  }}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* ── Sort + count bar ── */}
      <View
        style={{
          flexDirection: "row", alignItems: "center", justifyContent: "space-between",
          paddingHorizontal: 14, paddingVertical: 8,
        }}
      >
        <Text style={{ fontSize: 10, fontFamily: font.bodyMedium, color: t.muted }}>
          {searchQuery ? `${filtered.length} results for "${searchQuery}"` : `${filtered.length} listings`}
        </Text>
        <View style={{ flexDirection: "row", gap: 5 }}>
          {(["rating", "price_asc", "price_desc"] as const).map((s) => (
            <TouchableOpacity
              key={s}
              onPress={() => setSortBy(s)}
              style={{
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: radius.sm,
                backgroundColor: sortBy === s ? t.accent : t.surface,
                borderWidth: 1,
                borderColor: sortBy === s ? t.accent : t.line,
              }}
            >
              <Text
                style={{
                  fontSize: 9,
                  fontFamily: font.bodySemi,
                  color: sortBy === s ? t.onAccent : t.muted,
                }}
              >
                {s === "rating" ? "★ Top Rated" : s === "price_asc" ? "₹ Low–High" : "₹ High–Low"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* ── Listings ── */}
      {isLoading ? (
        <View style={{ flex: 1, paddingHorizontal: 14 }}>
          <SkeletonGroup rows={4} height={140} />
        </View>
      ) : filtered.length === 0 ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 32 }}>
          <View
            style={{
              width: 64, height: 64, borderRadius: radius.pill,
              backgroundColor: t.accentDim,
              alignItems: "center", justifyContent: "center", marginBottom: 12,
            }}
          >
            <Icon
              name={searchQuery ? "search" : FILTER_TABS.find((f) => f.value === activeType)?.icon ?? "listings"}
              size={30}
              color={t.accent}
            />
          </View>
          <Text
            style={{
              fontSize: 14, fontFamily: font.displaySemi, color: t.text,
              marginBottom: 4, textAlign: "center",
            }}
          >
            {searchQuery ? `No results for "${searchQuery}"` : "No listings found"}
          </Text>
          <Text style={{ fontSize: 11, fontFamily: font.bodyMedium, color: t.muted, textAlign: "center" }}>
            {searchQuery ? "Try a different search term or category." : "No live listings in this category yet."}
          </Text>
          {searchQuery && (
            <NeonButton
              title="Clear search"
              tone="blue"
              onPress={() => setSearchQuery("")}
              style={{ marginTop: 14 }}
            />
          )}
        </View>
      ) : (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 14, paddingTop: 8 }}
          showsVerticalScrollIndicator={false}
        >
          {filtered.map((listing: any, i: number) => (
            <Reveal key={listing.id} delay={motion.stagger * Math.min(i, 6) * 0.5} duration={300}>
              <ListingCard
                listing={listing}
                onPress={() =>
                  router.push({
                    pathname: "/(app)/personal/place-detail" as any,
                    params: { listingId: listing.id },
                  })
                }
              />
            </Reveal>
          ))}
          <View style={{ height: 24 }} />
        </ScrollView>
      )}
      </View>
    </SafeAreaView>
  );
}
