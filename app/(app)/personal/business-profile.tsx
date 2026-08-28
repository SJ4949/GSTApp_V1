import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CachedImage from "@/components/CachedImage";
import {
  useAddWishlistItemMutation,
  useGetExploreListingByIdQuery,
  useGetWishlistQuery,
  useRemoveWishlistItemMutation,
} from "@/store/apiSlice";
import { Icon, IconName } from "@/components/ui/Icon";
import { font } from "@/theme";
import { useFieldColors } from "./tokens";

const LISTING_ICON: Record<string, IconName> = {
  hotel: "hotel", trek_guide: "trek_guide", adventure_activity: "adventure_activity",
  taxi_driver: "taxi_driver", travel_agent: "travel_agent", gear_apparel: "gear_apparel",
  ride_rental: "ride_rental",
};
const LISTING_LABEL: Record<string, string> = {
  hotel: "Hotel & Homestay", trek_guide: "Trek Guide", adventure_activity: "Adventure Activity",
  taxi_driver: "Cab / Taxi", travel_agent: "Travel Agent", gear_apparel: "Gear & Apparel", ride_rental: "Ride Rental",
};

function inits(name: string) {
  return (name ?? "??").split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);
}
function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("en-IN", { month: "short", year: "numeric" });
}


const DEFAULT_Q_CHIPS = [
  "Is breakfast included?",
  "Cancellation policy?",
  "Group discounts?",
  "How to reach?",
];

export default function BusinessProfileScreen() {
  const C = useFieldColors();

  // Colour-bearing constants live in the component so they follow the
  // active theme (they were module-level literals before).
  const AVATAR_BG = [C.coralBg, C.lilacBg, C.greenBg, C.cream2];
  const AVATAR_C = [C.coral, C.lilac, C.green, C.muted];

  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading } = useGetExploreListingByIdQuery(id ?? "", { skip: !id });
  const [selectedPkg, setSelectedPkg] = useState<string | null>(null);
  const [showReviews, setShowReviews] = useState(false);

  const listing = data?.data?.listing ?? data?.data ?? null;

  // The heart in the hero had no handler. It now reads and writes the same
  // wishlist records as place-detail and the Wishlist screen.
  const { data: wishlistData } = useGetWishlistQuery({ kind: "listing" });
  const [addWishlistItem] = useAddWishlistItemMutation();
  const [removeWishlistItem] = useRemoveWishlistItemMutation();
  const savedItem = (wishlistData?.data ?? []).find((i: any) => i.listingId === id);

  const toggleSaved = () => {
    if (!id || !listing) return;
    if (savedItem) {
      removeWishlistItem(savedItem.id);
    } else {
      addWishlistItem({
        kind: "listing",
        listingId: id,
        name: listing.title ?? "Listing",
        emoji: LISTING_ICON[listing.listingType] ?? "mappin",
        heroColor: "#1a3a5c",
        subtitle: [LISTING_LABEL[listing.listingType], listing.city].filter(Boolean).join(" · "),
      });
    }
  };

  const reviews: any[] = data?.data?.reviews ?? [];
  const avgRating: number = data?.data?.averageRating ?? 0;
  const reviewCount: number = data?.data?.reviewCount ?? 0;

  const title = listing?.title ?? "Business Listing";
  const listingType = listing?.listingType ?? "hotel";
  const city = listing?.city ?? "";
  const state = listing?.state ?? "";
  const locationStr = [city, state].filter(Boolean).join(", ");

  const formData = listing?.formData ?? {};
  const description = formData.description ?? formData.about ?? "";
  const amenities: string[] = formData.amenities ?? formData.facilities ?? [];
  const packages: any[] = formData.packages ?? formData.roomTypes ?? [];
  const images: string[] = listing?.images ?? [];
  const coverImage: string | null = images[0] ?? null;

  const totalBookings: number = data?.data?.totalBookings ?? 0;

  const STATS = [
    { val: avgRating > 0 ? avgRating.toFixed(1) : "–", label: "Rating", stars: true },
    { val: String(reviewCount), label: "Reviews" },
    { val: String(totalBookings), label: "Bookings" },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <StatusBar style="light" backgroundColor="#1a3a5c" />

      {/* Hero */}
      <View
        style={{
          height: 130,
          backgroundColor: "#1a3a5c",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {coverImage
          ? <CachedImage uri={coverImage} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, width: "100%", height: "100%" }} />
          : <Icon name={LISTING_ICON[listingType] ?? "company"} size={42} color="rgba(255,255,255,0.5)" />}
        <View
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 60,
            backgroundColor: "rgba(0,0,0,0.35)",
          }}
        />
        <View
          style={{
            position: "absolute",
            top: 14,
            left: 14,
          }}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: "rgba(0,0,0,0.4)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name="back" size={16} color="#FFFFFF" weight="bold" />
          </TouchableOpacity>
        </View>
        <View
          style={{
            position: "absolute",
            top: 14,
            right: 14,
          }}
        >
          <TouchableOpacity
            onPress={toggleSaved}
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: "rgba(255,255,255,0.2)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon
              name="heart"
              size={16}
              color="#FFFFFF"
              weight={savedItem ? "fill" : "duotone"}
            />
          </TouchableOpacity>
        </View>
      </View>

      {isLoading && (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingTop: 60 }}>
          <ActivityIndicator color={C.coral} size="large" />
        </View>
      )}

      {!isLoading && (
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {/* Profile info */}
        <View style={{ padding: 14, paddingBottom: 8 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "flex-start",
              justifyContent: "space-between",
              marginBottom: 6,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "700",
                  color: C.navy,
                  marginBottom: 2,
                }}
              >
                {title}
              </Text>
              <Text style={{ fontSize: 11, color: C.muted }}>
                {LISTING_LABEL[listingType] ?? listingType}{locationStr ? ` · ${locationStr}` : ""}
              </Text>
            </View>
            <View
              style={{
                backgroundColor: C.greenBg,
                borderWidth: 1,
                borderColor: "#B8E0CF",
                borderRadius: 6,
                paddingHorizontal: 8,
                paddingVertical: 3,
              }}
            >
              <Text style={{ fontSize: 9, color: C.green, fontWeight: "700" }}>
                Verified
              </Text>
            </View>
          </View>

          {/* Stats row */}
          <View
            style={{
              flexDirection: "row",
              gap: 0,
              marginBottom: 10,
            }}
          >
            {STATS.map((s, i) => (
              <View
                key={s.label}
                style={{
                  flex: 1,
                  alignItems: "center",
                  borderRightWidth: i < STATS.length - 1 ? 1 : 0,
                  borderRightColor: C.border,
                  paddingVertical: 4,
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                  {(s as any).stars && <Icon name="reviews" size={12} color={C.amber} weight="fill" />}
                  <Text
                    style={{ fontSize: 14, fontFamily: font.bodyBold, color: C.navy, fontVariant: ["tabular-nums"] }}
                  >
                    {s.val}
                  </Text>
                </View>
                <Text style={{ fontSize: 9, fontFamily: font.bodyMedium, color: C.muted, marginTop: 1 }}>{s.label}</Text>
              </View>
            ))}
          </View>

          <Text
            style={{
              fontSize: 11,
              color: C.text,
              lineHeight: 17,
              marginBottom: 10,
            }}
          >
            {description || "No description available."}
          </Text>

          {/* Amenity chips */}
          {amenities.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 4 }}
            >
              <View style={{ flexDirection: "row", gap: 6 }}>
                {amenities.map((c: string) => (
                  <View
                    key={c}
                    style={{
                      backgroundColor: C.cream2,
                      borderRadius: 20,
                      paddingHorizontal: 9,
                      paddingVertical: 4,
                    }}
                  >
                    <Text style={{ fontSize: 10, color: C.muted }}>{c}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          )}
        </View>

        {/* Packages */}
        {packages.length > 0 && (
        <>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 14,
            paddingVertical: 6,
            borderTopWidth: 1,
            borderTopColor: C.cream2,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "700", color: C.navy }}>
            Packages
          </Text>
        </View>
        <View style={{ paddingHorizontal: 14, paddingBottom: 6 }}>
          {packages.map((pkg: any, pkgIdx: number) => {
            const pkgId = pkg.id ?? String(pkgIdx);
            const isSelected = selectedPkg === pkgId;
            return (
              <TouchableOpacity
                key={pkg.id}
                onPress={() => setSelectedPkg(isSelected ? null : pkgId)}
                activeOpacity={0.8}
                style={{
                  backgroundColor: isSelected ? C.amberLight : "#fff",
                  borderWidth: 1.5,
                  borderColor: isSelected
                    ? C.amber
                    : pkg.popular
                    ? C.amber
                    : C.border,
                  borderRadius: 12,
                  padding: 11,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 8,
                }}
              >
                {pkg.popular && (
                  <View
                    style={{
                      position: "absolute",
                      top: -8,
                      left: 10,
                      backgroundColor: C.amber,
                      borderRadius: 20,
                      paddingHorizontal: 8,
                      paddingVertical: 2,
                    }}
                  >
                    <Text
                      style={{ fontSize: 8, color: "#fff", fontWeight: "700" }}
                    >
                      POPULAR
                    </Text>
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text
                    style={{ fontSize: 11, fontWeight: "600", color: C.text }}
                  >
                    {pkg.label ?? pkg.name ?? pkg.type ?? "Package"}
                  </Text>
                  <Text style={{ fontSize: 10, color: C.muted, marginTop: 1 }}>
                    {pkg.sub ?? pkg.description ?? pkg.includes ?? ""}
                  </Text>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "700",
                      color: C.amber,
                    }}
                  >
                    {pkg.price ? `₹${Number(pkg.price).toLocaleString("en-IN")}` : pkg.priceDisplay ?? "–"}
                  </Text>
                  <Text style={{ fontSize: 9, color: C.muted }}>per night</Text>
                </View>
                {isSelected && (
                  <View
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 10,
                      backgroundColor: C.amber,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon name="check" size={10} color="#FFFFFF" weight="bold" />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
        </>
        )}

        {/* Questions to ask */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 14,
            paddingVertical: 6,
            borderTopWidth: 1,
            borderTopColor: C.cream2,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Icon name="sparkle" size={13} color={C.coralDark} weight="fill" />
            <Text style={{ fontSize: 12, fontFamily: font.bodyBold, color: C.navy }}>
              Questions to ask
            </Text>
          </View>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ paddingHorizontal: 14, marginBottom: 10 }}
        >
          <View style={{ flexDirection: "row", gap: 6, paddingBottom: 4 }}>
            {DEFAULT_Q_CHIPS.map((q) => (
              <View
                key={q}
                style={{
                  backgroundColor: C.cream2,
                  borderRadius: 20,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderWidth: 1,
                  borderColor: C.border,
                }}
              >
                <Text style={{ fontSize: 10, color: C.muted }}>{q}</Text>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Reviews (collapsible) */}
        <TouchableOpacity
          onPress={() => setShowReviews((v) => !v)}
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderTopWidth: 1,
            borderTopColor: C.cream2,
          }}
          activeOpacity={0.7}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: C.navy,
              flex: 1,
            }}
          >
            Reviews ({reviewCount})
          </Text>
          <Text style={{ fontSize: 12, color: C.muted }}>
            {showReviews ? "▲" : "▼"}
          </Text>
        </TouchableOpacity>
        {showReviews && (
          <View style={{ paddingHorizontal: 14, paddingBottom: 6 }}>
            {reviews.length === 0 && (
              <Text style={{ fontSize: 11, color: C.muted, textAlign: "center", paddingVertical: 16 }}>No reviews yet.</Text>
            )}
            {reviews.map((rev: any, idx: number) => {
              const ci = idx % AVATAR_BG.length;
              return (
              <View
                key={rev.id ?? idx}
                style={{
                  backgroundColor: "#fff",
                  borderWidth: 1.5,
                  borderColor: C.border,
                  borderRadius: 12,
                  padding: 11,
                  marginBottom: 8,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 5,
                  }}
                >
                  <View
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 14,
                      backgroundColor: AVATAR_BG[ci],
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 10,
                        fontWeight: "700",
                        color: AVATAR_C[ci],
                      }}
                    >
                      {inits(rev.author?.name ?? "TU")}
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontSize: 10,
                      fontWeight: "600",
                      color: C.text,
                      flex: 1,
                    }}
                  >
                    {rev.author?.name ?? "Guest"}
                  </Text>
                  <Text style={{ fontSize: 10, color: C.amber }}>
                    {"\u2605".repeat(Math.round(rev.rating ?? 0))}
                  </Text>
                  <Text style={{ fontSize: 9, color: C.muted }}>{fmtDate(rev.createdAt)}</Text>
                </View>
                <Text style={{ fontSize: 10, color: C.muted, lineHeight: 15 }}>
                  {rev.content}
                </Text>
              </View>
              );
            })}
          </View>
        )}

        {/* Dual CTA */}
        <View
          style={{
            flexDirection: "row",
            gap: 8,
            padding: 14,
            paddingTop: 8,
            borderTopWidth: 1,
            borderTopColor: C.cream2,
          }}
        >
          <TouchableOpacity
            onPress={() => setShowReviews(true)}
            style={{
              flex: 1,
              borderWidth: 1.5,
              borderColor: C.border,
              borderRadius: 12,
              padding: 11,
              alignItems: "center",
            }}
            activeOpacity={0.8}
          >
            <Text style={{ fontSize: 11, fontWeight: "600", color: C.navy }}>
              View reviews
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: "/(app)/personal/booking-chat" as any,
                params: {
                  listingId: listing?.id ?? id,
                  listingName: title,
                  listingType,
                },
              })
            }
            style={{
              flex: 1,
              backgroundColor: C.coral,
              borderRadius: 12,
              padding: 11,
              alignItems: "center",
            }}
            activeOpacity={0.85}
          >
            <Text style={{ fontSize: 11, fontWeight: "700", color: "#fff" }}>
              Chat & Book
            </Text>
          </TouchableOpacity>
        </View>
        <View style={{ height: 16 }} />
      </ScrollView>
      )}
    </SafeAreaView>
  );
}
