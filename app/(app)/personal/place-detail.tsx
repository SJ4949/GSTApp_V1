import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  ScrollView,
  Share,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  useGetExploreListingByIdQuery,
  useGetReviewsQuery,
  useGetExploreListingsQuery,
  useGetWishlistQuery,
  useAddWishlistItemMutation,
  useRemoveWishlistItemMutation,
} from "../../../store/apiSlice";
import CachedImage from "@/components/CachedImage";
import StayRequirements, { StayReq } from "./components/StayRequirements";
import { Icon, IconName } from "@/components/ui/Icon";
import { font, useTheme } from "@/theme";
import { useFieldColors } from "./tokens";

const toISO = (d: Date) => d.toISOString().slice(0, 10);

// ── helpers ──────────────────────────────────────────────────────────────────
const TYPE_META: Record<string, { icon: IconName; label: string; heroBg: string }> = {
  hotel: { icon: "hotel", label: "Hotel / Stay", heroBg: "#1a3a5c" },
  "trek-guide": { icon: "trek_guide", label: "Trek Guide", heroBg: "#1B5E20" },
  "adventure-activity": { icon: "adventure_activity", label: "Adventure Activity", heroBg: "#B71C1C" },
  "taxi-driver": { icon: "taxi_driver", label: "Taxi Driver", heroBg: "#4A3728" },
  "travel-agent": { icon: "travel_agent", label: "Travel Agent", heroBg: "#1A237E" },
  "gear-apparel": { icon: "gear_apparel", label: "Gear & Apparel", heroBg: "#004D40" },
  "ride-rental": { icon: "ride_rental", label: "Ride Rental", heroBg: "#880E4F" },
};

// Save payload metadata, keyed by the canonical (underscore) listingType, so a
// saved item renders correctly on the Wishlist screen's card.
const SAVE_META: Record<string, { emoji: string; color: string; label: string }> = {
  hotel: { emoji: "hotel", color: "#1a3a5c", label: "Hotel" },
  trek_guide: { emoji: "trek_guide", color: "#1B5E20", label: "Trek Guide" },
  adventure_activity: { emoji: "adventure_activity", color: "#B71C1C", label: "Adventure" },
  taxi_driver: { emoji: "taxi_driver", color: "#4A3728", label: "Cab / Taxi" },
  travel_agent: { emoji: "travel_agent", color: "#1A237E", label: "Travel Agent" },
  gear_apparel: { emoji: "gear_apparel", color: "#004D40", label: "Gear & Apparel" },
  ride_rental: { emoji: "ride_rental", color: "#880E4F", label: "Ride Rental" },
};

const SCREEN_W = Dimensions.get("window").width;

/** Five stars, filled to the rating. */
function StarRow({ rating, size = 10 }: { rating: number; size?: number }) {
  const full = Math.round(rating);
  return (
    <View style={{ flexDirection: "row", gap: 1 }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Icon
          key={i}
          name="reviews"
          size={size}
          color="#F4B942"
          weight={i < full ? "fill" : "regular"}
        />
      ))}
    </View>
  );
}

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" });
}

function getPrice(listing: any): string | null {
  const raw =
    listing.pricePerNight ??
    listing.pricePerDay ??
    listing.basePrice ??
    listing.formData?.basePrice ??
    listing.formData?.pricePerNight ??
    listing.formData?.pricePerDay ??
    listing.formData?.startingPrice;
  if (!raw) return null;
  return `₹${Number(raw).toLocaleString("en-IN")}`;
}

function getDescription(listing: any): string {
  return (
    listing.description ??
    listing.formData?.description ??
    listing.formData?.aboutHost ??
    listing.formData?.overview ??
    `Explore this ${listing.listingType?.replace(/-/g, " ")} listing in ${listing.city ?? listing.location ?? "India"}.`
  );
}

// ── Review card ───────────────────────────────────────────────────────────────


function ReviewCard({ review, idx }: { review: any; idx: number }) {
  const C = useFieldColors();
  const AVATAR_BG = [C.greenBg, C.coralBg, C.blueBg, C.amberMid, C.lilacBg];
  const AVATAR_FG = [C.green, C.coral, C.blue, C.amberDark, C.lilac];
  const ci = idx % AVATAR_BG.length;
  const initials = (review.author?.name ?? "TU")
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  return (
    <View style={{ backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 11, marginBottom: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 5 }}>
        <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: AVATAR_BG[ci], alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontSize: 10, fontWeight: "700", color: AVATAR_FG[ci] }}>{initials}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 11, fontWeight: "600", color: C.text }}>{review.author?.name ?? "Guest"}</Text>
          <Text style={{ fontSize: 9, color: C.muted }}>{fmtDate(review.createdAt)}</Text>
        </View>
        <StarRow rating={review.rating ?? 0} />
      </View>
      <Text style={{ fontSize: 10, color: C.muted, lineHeight: 15 }} numberOfLines={3}>
        {review.content}
      </Text>
    </View>
  );
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function PlaceDetailScreen() {
  const C = useFieldColors();
  const { t } = useTheme();

  // Colour-bearing constants live in the component so they follow the
  // active theme (they were module-level literals before).

  const { listingId, name: placeName } = useLocalSearchParams<{ listingId?: string; name?: string }>();
  const [saved, setSaved] = useState(false);
  // Hotels/stays gate the detail behind a "select your requirements" step.
  const [reqDone, setReqDone] = useState(false);
  const [stayReq, setStayReq] = useState<StayReq | null>(null);

  // The heart uses the shared wishlist API (kind=listing) so saving here and
  // the Wishlist screen's "Saved Businesses" tab read/write the same records.
  const { data: wishlistData } = useGetWishlistQuery({ kind: "listing" });
  const [addWishlistItem] = useAddWishlistItemMutation();
  const [removeWishlistItem] = useRemoveWishlistItemMutation();
  const savedItem = (wishlistData?.data ?? []).find(
    (i: any) => i.listingId === listingId
  );
  React.useEffect(() => {
    setSaved(!!savedItem);
  }, [savedItem?.id]);

  const toggleSaved = () => {
    if (!listingId || !listing) return;
    if (savedItem) {
      setSaved(false);
      removeWishlistItem(savedItem.id);
    } else {
      setSaved(true);
      const sm = SAVE_META[listing.listingType] ?? {
        emoji: "mappin", color: "#1a3a5c", label: "Listing",
      };
      addWishlistItem({
        kind: "listing",
        listingId,
        name: listing.title ?? "Listing",
        emoji: sm.emoji,
        heroColor: sm.color,
        subtitle: [sm.label, listing.city, avgRating > 0 ? `${avgRating.toFixed(1)} stars` : null]
          .filter(Boolean)
          .join(" · "),
      });
    }
  };

  const { data: listingData, isLoading } = useGetExploreListingByIdQuery(
    listingId!,
    { skip: !listingId }
  );
  const { data: reviewsData } = useGetReviewsQuery(
    { listingId: listingId! },
    { skip: !listingId }
  );

  // The explore-by-id endpoint wraps the listing:
  //   data = { listing, reviews, averageRating, reviewCount }
  const payload: any = listingData?.data ?? {};
  const listing: any = payload.listing ?? payload;
  const apiReviews: any[] = Array.isArray(payload.reviews) ? payload.reviews : [];
  const fallbackReviews: any[] = reviewsData?.data?.reviews ?? reviewsData?.data ?? [];
  const reviews: any[] = apiReviews.length ? apiReviews : fallbackReviews;
  const totalReviews: number = payload.reviewCount ?? reviewsData?.data?.total ?? reviews.length;

  // Nearby listings (same city, different listing)
  const cityFilter = listing?.city ?? listing?.formData?.city;
  const { data: nearbyData } = useGetExploreListingsQuery(
    cityFilter ? { limit: 5 } : undefined,
    { skip: !cityFilter }
  );
  const nearby: any[] = (nearbyData?.data?.items ?? nearbyData?.data ?? [])
    .filter((l: any) => l.id !== listingId)
    .slice(0, 3);

  const meta = TYPE_META[listing?.listingType ?? ""] ?? { icon: "mappin" as IconName, label: listing?.listingType ?? "Listing", heroBg: "#1a3a5c" };
  const heroImages: string[] = Array.isArray(listing?.images)
    ? listing.images.filter(Boolean)
    : [];
  const price = listing ? getPrice(listing) : null;
  const avgRating: number = payload.averageRating ?? listing?.avgRating ?? listing?.rating ?? 0;
  const description = listing ? getDescription(listing) : "";

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out ${listing?.title ?? "this listing"} on Get Set Travel!\n${listing?.city ?? ""}\n${avgRating > 0 ? `${avgRating.toFixed(1)} stars` : "New"} · ${price ?? "Contact for price"}`,
        title: listing?.title ?? "GST Listing",
      });
    } catch {
      Alert.alert("Unable to share right now.");
    }
  };

  const handleChat = () => {
    if (!listingId) return;
    router.push({
      pathname: "/(app)/personal/booking-chat" as any,
      params: {
        listingId,
        listingName: listing?.title ?? "Business",
        listingType: listing?.listingType ?? "",
        // Pass along the stay requirements (hotels only) so the chat/booking
        // can pre-fill dates, guests and rooms.
        ...(stayReq
          ? {
            checkIn: toISO(stayReq.checkIn),
            checkOut: toISO(stayReq.checkOut),
            guests: String(stayReq.guests),
            rooms: String(stayReq.rooms),
            prefs: stayReq.prefs.join(", "),
          }
          : {}),
      },
    });
  };

  // Only a real fetch shows the loader. Arriving with no listingId used to land
  // here too and spin forever; it now falls through to the not-found state.
  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#1a3a5c" }} edges={[]}>
        <StatusBar style="light" backgroundColor="#1a3a5c" />
        <View style={{ height: 200, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator color="#fff" size="large" />
        </View>
        <View style={{ flex: 1, backgroundColor: "#fff", alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: C.muted, fontSize: 12 }}>Loading listing…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!listing) {
    // Two ways to get here: a listing that no longer exists, or a stop on an
    // AI-built itinerary that was never a listing. The second case gets a
    // search instead of a dead end.
    const noListing = !listingId;
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top"]}>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 32 }}>
          <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: C.cream2, alignItems: "center", justifyContent: "center", marginBottom: 13 }}>
            <Icon name="mappin" size={24} color={C.muted} />
          </View>
          <Text style={{ fontSize: 14, fontWeight: "700", color: C.navy, marginBottom: 6 }}>
            {noListing ? (placeName ? `No page for ${placeName} yet` : "Nothing to show") : "Listing not found"}
          </Text>
          <Text style={{ fontSize: 11, color: C.muted, textAlign: "center", marginBottom: 20 }}>
            {noListing
              ? "This stop isn't a bookable listing. Search to find operators and stays around it."
              : "This listing may have been removed or is no longer available."}
          </Text>
          {noListing && (
            <TouchableOpacity
              onPress={() =>
                router.replace({
                  pathname: "/(app)/personal/search-discover" as any,
                  params: { location: placeName ?? "" },
                })
              }
              style={{ backgroundColor: C.coral, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 10, marginBottom: 10 }}
            >
              <Text style={{ fontSize: 12, fontWeight: "700", color: "#fff" }}>
                {placeName ? `Search ${placeName}` : "Search listings"}
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={() => router.back()}
            style={{
              backgroundColor: noListing ? C.cream2 : C.coral,
              borderRadius: 10, paddingHorizontal: 20, paddingVertical: 10,
            }}>
            <Text style={{ fontSize: 12, fontWeight: "700", color: noListing ? C.navy : "#fff" }}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Hotels/stays: collect requirements before revealing the detail page.
  if (listing.listingType === "hotel" && !reqDone) {
    return (
      <StayRequirements
        listing={listing}
        onBack={() => router.back()}
        onContinue={(req) => { setStayReq(req); setReqDone(true); }}
        onSkip={() => setReqDone(true)}
      />
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: meta.heroBg }} edges={[]}>
      <StatusBar style="light" backgroundColor={meta.heroBg} />

      {/* Hero — swipeable listing photos when available, emoji tile otherwise */}
      <View style={{ height: 200, backgroundColor: meta.heroBg, alignItems: "center", justifyContent: "center", position: "relative" }}>
        {heroImages.length > 0 ? (
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
          >
            {heroImages.map((uri, i) => (
              <CachedImage
                key={i}
                uri={uri}
                style={{ width: SCREEN_W, height: 200 }}
                contentFit="cover"
              />
            ))}
          </ScrollView>
        ) : (
          <Icon name={meta.icon} size={58} color="rgba(255,255,255,0.45)" />
        )}
        <View style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 100, backgroundColor: "rgba(0,0,0,0.45)" }} />

        {/* Top buttons */}
        <View style={{ position: "absolute", top: 44, left: 14, right: 14, flexDirection: "row", justifyContent: "space-between", zIndex: 10 }}>
          <TouchableOpacity onPress={() => router.back()}
            style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" }}>
            <Icon name="back" size={15} color="#FFFFFF" weight="bold" />
          </TouchableOpacity>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity onPress={toggleSaved}
              style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" }}>
              <Icon name="heart" size={15} color="#FFFFFF" weight={saved ? "fill" : "duotone"} />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleShare}
              style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" }}>
              <Icon name="send" size={14} color="#FFFFFF" weight="fill" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Name overlay */}
        <View style={{ position: "absolute", bottom: 14, left: 14, right: 80, zIndex: 10 }}>
          <Text style={{ fontSize: 17, fontWeight: "700", color: "#fff" }} numberOfLines={2}>
            {listing.title ?? "Untitled Listing"}
          </Text>
          <Text style={{ fontSize: 10, color: "rgba(255,255,255,0.75)", marginTop: 2 }}>
            {[listing.city, listing.state].filter(Boolean).join(", ") || listing.location || "India"} · {meta.label}
          </Text>
        </View>

        {/* Live badge */}
        {listing.status === "live" && (
          <View style={{ position: "absolute", bottom: 20, right: 14, zIndex: 10, backgroundColor: C.greenBg, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
              <Icon name="check" size={9} color={C.green} weight="bold" />
              <Text style={{ fontSize: 9, fontFamily: font.bodyBold, color: C.green }}>Verified</Text>
            </View>
          </View>
        )}
      </View>

      <ScrollView style={{ flex: 1, backgroundColor: "#fff" }} showsVerticalScrollIndicator={false}>
        {/* Selected stay summary (hotels only) */}
        {stayReq && (
          <TouchableOpacity
            onPress={() => setReqDone(false)}
            activeOpacity={0.85}
            style={{ marginHorizontal: 16, marginTop: 14, backgroundColor: C.lilacBg, borderWidth: 1, borderColor: C.lilacLight, borderRadius: 12, padding: 11, flexDirection: "row", alignItems: "center", gap: 10 }}
          >
            <Icon name="calendar" size={17} color={C.coral} weight="fill" />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, fontWeight: "700", color: C.lilac }}>
                {stayReq.checkIn.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} → {stayReq.checkOut.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
              </Text>
              <Text style={{ fontSize: 10, color: C.lilac }}>
                {stayReq.guests} guest{stayReq.guests > 1 ? "s" : ""} · {stayReq.rooms} room{stayReq.rooms > 1 ? "s" : ""}
              </Text>
            </View>
            <Text style={{ fontSize: 10, fontWeight: "700", color: C.lilac }}>Edit ›</Text>
          </TouchableOpacity>
        )}
        <View style={{ padding: 16 }}>

          {/* Quick stats */}
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
            <View style={{ flex: 1, backgroundColor: C.cream2, borderRadius: 10, padding: 9, alignItems: "center" }}>
              <Text style={{ fontSize: 13, fontWeight: "700", color: "#F4B942" }}>
                {avgRating > 0 ? avgRating.toFixed(1) : "New"}
              </Text>
              <Text style={{ fontSize: 9, color: C.muted, marginTop: 1 }}>
                {totalReviews > 0 ? `${totalReviews} reviews` : "No reviews yet"}
              </Text>
            </View>
            {price && (
              <View style={{ flex: 1, backgroundColor: C.cream2, borderRadius: 10, padding: 9, alignItems: "center" }}>
                <Text style={{ fontSize: 12, fontWeight: "700", color: C.navy }}>{price}</Text>
                <Text style={{ fontSize: 9, color: C.muted, marginTop: 1 }}>Starting price</Text>
              </View>
            )}
            <View style={{ flex: 1, backgroundColor: listing.status === "live" ? C.greenBg : C.amberMid, borderRadius: 10, padding: 9, alignItems: "center" }}>
              <Text style={{ fontSize: 12, fontWeight: "700", color: listing.status === "live" ? C.green : C.amberDark }}>
                {listing.status === "live" ? "Available" : "Unavailable"}
              </Text>
              <Text style={{ fontSize: 9, color: C.muted, marginTop: 1 }}>Status</Text>
            </View>
          </View>

          {/* Description */}
          {description ? (
            <Text style={{ fontSize: 11, color: C.text, lineHeight: 18, marginBottom: 14 }}>
              {description}
            </Text>
          ) : null}

          {/* Mango tip */}
          <View style={{ backgroundColor: C.amberLight, borderLeftWidth: 3, borderLeftColor: C.amber, borderRadius: 10, padding: 11, flexDirection: "row", gap: 8, marginBottom: 14 }}>
            <Icon name="sparkle" size={15} color={C.coral} weight="fill" />
            <Text style={{ fontSize: 10, color: "#8B6A3A", lineHeight: 15, flex: 1 }}>
              <Text style={{ fontWeight: "700" }}>Mango tip: </Text>
              Chat with the business first to confirm availability, pricing, and any special requirements before booking.
            </Text>
          </View>

          {/* Reviews */}
          {reviews.length > 0 && (
            <>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <Text style={{ fontSize: 12, fontWeight: "700", color: C.navy }}>
                  Guest Reviews
                </Text>
                <Text style={{ fontSize: 9, color: C.muted }}>{totalReviews} total</Text>
              </View>
              {reviews.slice(0, 3).map((r: any, i: number) => (
                <ReviewCard key={r.id} review={r} idx={i} />
              ))}
              {totalReviews > 3 && (
                <Text style={{ fontSize: 10, color: C.coral, fontWeight: "600", textAlign: "center", marginBottom: 14 }}>
                  + {totalReviews - 3} more reviews
                </Text>
              )}
            </>
          )}

          {/* Nearby listings */}
          {nearby.length > 0 && (
            <>
              <Text style={{ fontSize: 12, fontWeight: "700", color: C.navy, marginBottom: 8, marginTop: 4 }}>
                You might also like
              </Text>
              {nearby.map((nb: any) => {
                const nbMeta = TYPE_META[nb.listingType ?? ""] ?? { icon: "mappin" as IconName, label: nb.listingType ?? "" };
                return (
                  <TouchableOpacity
                    key={nb.id}
                    onPress={() => router.push({ pathname: "/(app)/personal/place-detail" as any, params: { listingId: nb.id } })}
                    style={{ flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 11, gap: 10, marginBottom: 8 }}
                    activeOpacity={0.8}
                  >
                    <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: C.cream2, alignItems: "center", justifyContent: "center" }}>
                      <Icon name={nbMeta.icon} size={19} color="rgba(255,255,255,0.6)" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 11, fontWeight: "600", color: C.text }} numberOfLines={1}>
                        {nb.title ?? "Untitled"}
                      </Text>
                      <Text style={{ fontSize: 10, color: C.muted }}>{nbMeta.label}</Text>
                    </View>
                    {getPrice(nb) && (
                      <Text style={{ fontSize: 10, color: C.coral, fontWeight: "600" }}>{getPrice(nb)}</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </>
          )}

          {/* Action buttons */}
          <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
            <TouchableOpacity
              onPress={handleChat}
              style={{ flex: 1, backgroundColor: C.coral, borderRadius: 10, padding: 11, alignItems: "center" }}
              activeOpacity={0.85}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Icon name="chats" size={13} color={t.onAccent} weight="fill" />
                <Text style={{ fontSize: 11.5, fontFamily: font.bodyBold, color: t.onAccent }}>Chat & Book</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push({
                pathname: "/(app)/personal/post-trip-review" as any,
                params: { listingId, listingName: listing.title },
              })}
              style={{ flex: 1, borderWidth: 1.5, borderColor: C.border, borderRadius: 10, padding: 11, alignItems: "center" }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Icon name="reviews" size={13} color={C.amberDark} weight="fill" />
                <Text style={{ fontSize: 11.5, fontFamily: font.bodySemi, color: C.text }}>Write Review</Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={{ height: 24 }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
