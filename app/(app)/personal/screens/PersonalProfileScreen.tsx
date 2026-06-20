import { useAppSelector } from "@/store/hooks";
import { selectCurrentUser } from "@/store/authSlice";
import { useGetMyBookingsQuery } from "@/store/apiSlice";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { P } from "../tokens";

const TRAVEL_STYLES = ["🏔️ Adventure", "🌿 Nature", "🏛️ Cultural"];

const MAP_PINS = [
  { city: "Manali", emoji: "🏔️", color: P.coral, top: "35%", left: "40%" } as const,
  { city: "Hampi", emoji: "🏛️", color: P.lilac, top: "55%", left: "46%" } as const,
  { city: "Goa", emoji: "🏖️", color: P.green, top: "60%", left: "30%" } as const,
  { city: "Varanasi", emoji: "🕌", color: P.amber, top: "28%", left: "58%" } as const,
  { city: "Coorg", emoji: "🌴", color: P.teal, top: "70%", left: "60%" } as const,
];

const TRIP_HISTORY = [
  { id: "t1", emoji: "🏔️", title: "Spiti Valley · Jun 2025", sub: "8 days · Solo · With Himalayan Ventures" },
  { id: "t2", emoji: "🏖️", title: "Goa · Dec 2024", sub: "5 days · Couple · 3 businesses booked" },
];

const PHOTOS = [
  { id: "p1", emoji: "🏔️", bg: "#1a3a5c" },
  { id: "p2", emoji: "🌿", bg: "#1a6b3c" },
  { id: "p3", emoji: "🌅", bg: P.coral },
  { id: "p4", emoji: "🏜️", bg: P.amber },
  { id: "p5", emoji: "🕌", bg: P.lilacBg },
  { id: "p6", emoji: "🌊", bg: P.tealBg },
];

const COLLECTIONS = [
  { id: "c1", emoji: "🏔️", name: "Manali 2025", date: "Jun 14–20", count: 18, bg: "#1a3a5c" },
  { id: "c2", emoji: "🌅", name: "Goa May", date: "May 10–14", count: 12, bg: P.coral },
  { id: "c3", emoji: "🌿", name: "Triund Trek", date: "Sep 2024", count: 8, bg: P.green },
];


const LISTING_EMOJIS: Record<string, string> = {
  hotel: "🏨", trek_guide: "🏕️", adventure_activity: "🪂",
  taxi_driver: "🚕", travel_agent: "✈️", gear_apparel: "🎒", ride_rental: "🏍️",
};

export default function PersonalProfileScreen({ onNavigate, onOpenMore, onViewAllPhotos, onOpenCollection }: { onNavigate: (s: string) => void; onOpenMore: () => void; onViewAllPhotos?: () => void; onOpenCollection?: (id: string) => void }) {
  const user = useAppSelector(selectCurrentUser);
  const name = user?.name ?? "Traveller";
  const { data: bookingsData } = useGetMyBookingsQuery();

  const allBookings: any[] = bookingsData?.data?.items ?? [];
  const completedBookings = allBookings.filter((b: any) => b.status === "completed");
  const tripCount = allBookings.length;

  const tripHistory = completedBookings.slice(0, 3).map((b: any) => ({
    id: b.id,
    emoji: LISTING_EMOJIS[b.listingType] ?? "✈️",
    title: `${b.listingTitle} · ${new Date(b.checkIn).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}`,
    sub: `${Math.max(1, Math.ceil((new Date(b.checkOut).getTime() - new Date(b.checkIn).getTime()) / 86400000))} days · ${b.guests} guest${b.guests > 1 ? "s" : ""}`,
  }));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: P.cream }} showsVerticalScrollIndicator={false}>
      {/* Cover + avatar */}
      <View style={{ height: 110, overflow: "visible", position: "relative" }}>
        <View style={{ height: 110, backgroundColor: "#1a3a5c", alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontSize: 40 }}>🌍</Text>
        </View>
        <View style={{ position: "absolute", bottom: -20, left: 16, width: 64, height: 64, borderRadius: 32, borderWidth: 3, borderColor: "#fff", backgroundColor: P.amberMid, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontSize: 26 }}>😊</Text>
        </View>
        {/* 3-dot menu */}
        <TouchableOpacity
          onPress={onOpenMore}
          style={{ position: "absolute", top: 10, right: 12, width: 32, height: 32, borderRadius: 16, backgroundColor: "rgba(0,0,0,0.35)", alignItems: "center", justifyContent: "center" }}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={{ fontSize: 16, color: "#fff", lineHeight: 18 }}>⋮</Text>
        </TouchableOpacity>
      </View>

      {/* Name + bio */}
      <View style={{ paddingTop: 28, paddingHorizontal: 16, paddingBottom: 10, backgroundColor: "#fff" }}>
        <Text style={{ fontSize: 16, fontWeight: "800", color: P.text }}>{name}</Text>
        <Text style={{ fontSize: 11, color: P.muted, marginBottom: 6 }}>@aarav_travels · Delhi, India 📍</Text>
        <Text style={{ fontSize: 11, color: P.text, lineHeight: 17 }}>
          Mountains, chai, and sunsets. Certified road tripper 🚗 | 14 countries explored 🌍
        </Text>
      </View>

      {/* Travel style chips — below bio, above stats */}
      <View style={{ backgroundColor: "#fff", paddingHorizontal: 16, paddingBottom: 10, flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
        {TRAVEL_STYLES.map((tag) => (
          <View key={tag} style={{ backgroundColor: "#fff", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: P.border }}>
            <Text style={{ fontSize: 10, color: P.text }}>{tag}</Text>
          </View>
        ))}
      </View>

      {/* Followers / Following / Trips / Mango Score */}
      <View style={{ flexDirection: "row", backgroundColor: "#fff", paddingHorizontal: 16, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: P.border }}>
        {[
          { val: "1.2k", label: "Followers" },
          { val: "348", label: "Following" },
          { val: String(tripCount), label: "Trips" },
          { val: "92🐒", label: "Mango Score", coral: true },
        ].map((stat) => (
          <View key={stat.label} style={{ flex: 1, alignItems: "center" }}>
            <Text style={{ fontSize: 14, fontWeight: "800", color: stat.coral ? P.coral : P.navy }}>{stat.val}</Text>
            <Text style={{ fontSize: 9, color: stat.coral ? P.muted : P.coral, marginTop: 1, textAlign: "center" }}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* Travel Map */}
      <View style={{ paddingHorizontal: 16, paddingTop: 14 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <Text style={{ fontSize: 12, fontWeight: "600", color: P.navy }}>My Travel Map 🗺️</Text>
          <Text style={{ fontSize: 11, color: P.coral, fontWeight: "600" }}>Full map →</Text>
        </View>
        <View style={{ height: 130, borderRadius: 12, backgroundColor: "#DCEAF5", borderWidth: 1.5, borderColor: P.border, overflow: "hidden", position: "relative", marginBottom: 10 }}>
          {/* subtle dot grid */}
          <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, opacity: 0.15, backgroundColor: "transparent" }} />
          {MAP_PINS.map((pin) => (
            <View
              key={pin.city}
              style={{
                position: "absolute",
                top: pin.top,
                left: pin.left,
                alignItems: "center",
              }}
            >
              <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: pin.color, borderWidth: 3, borderColor: "#fff", alignItems: "center", justifyContent: "center", shadowColor: "#000", shadowOpacity: 0.25, shadowRadius: 4, elevation: 3 }}>
                <Text style={{ fontSize: 9 }}>{pin.emoji}</Text>
              </View>
              <View style={{ backgroundColor: "#fff", borderRadius: 5, paddingHorizontal: 4, paddingVertical: 2, marginTop: 2, shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 2, elevation: 1 }}>
                <Text style={{ fontSize: 8, fontWeight: "600", color: P.navy }}>{pin.city}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Trip History */}
      <View style={{ paddingHorizontal: 16 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <Text style={{ fontSize: 12, fontWeight: "600", color: P.navy }}>Trip History</Text>
          <Text style={{ fontSize: 11, color: P.coral, fontWeight: "600" }}>All trips →</Text>
        </View>
        {tripHistory.map((trip: any) => (
          <View key={trip.id} style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: P.cream2 }}>
            <Text style={{ fontSize: 22 }}>{trip.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, fontWeight: "600", color: P.text }}>{trip.title}</Text>
              <Text style={{ fontSize: 10, color: P.muted }}>{trip.sub}</Text>
            </View>
            <View style={{ backgroundColor: P.greenBg, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 }}>
              <Text style={{ fontSize: 9, fontWeight: "600", color: P.green }}>Completed</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Photos */}
      <View style={{ paddingHorizontal: 16, paddingTop: 14 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <Text style={{ fontSize: 12, fontWeight: "600", color: P.navy }}>Photos</Text>
          <TouchableOpacity onPress={onViewAllPhotos}>
            <Text style={{ fontSize: 11, color: P.coral, fontWeight: "600" }}>View all →</Text>
          </TouchableOpacity>
        </View>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 16, gap: 2, marginBottom: 10 }}>
        {PHOTOS.map((photo) => (
          <TouchableOpacity key={photo.id} onPress={onViewAllPhotos} style={{ width: "32%", aspectRatio: 1, borderRadius: 8, overflow: "hidden", backgroundColor: photo.bg, alignItems: "center", justifyContent: "center", marginBottom: 2 }}>
            <Text style={{ fontSize: 22 }}>{photo.emoji}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Collections by Trip */}
      <View style={{ paddingHorizontal: 16 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <Text style={{ fontSize: 12, fontWeight: "600", color: P.navy }}>Collections by Trip</Text>
          <Text style={{ fontSize: 11, color: P.coral, fontWeight: "600" }}>All →</Text>
        </View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 10, paddingBottom: 10 }}>
        {COLLECTIONS.map((col) => (
          <TouchableOpacity key={col.id} onPress={() => onOpenCollection?.(col.id)} style={{ width: 96 }}>
            <View style={{ width: 96, height: 96, borderRadius: 12, backgroundColor: col.bg, alignItems: "center", justifyContent: "center", position: "relative" }}>
              <Text style={{ fontSize: 28 }}>{col.emoji}</Text>
              <View style={{ position: "absolute", bottom: 5, right: 5, backgroundColor: "rgba(0,0,0,0.55)", borderRadius: 5, paddingHorizontal: 4, paddingVertical: 2 }}>
                <Text style={{ fontSize: 8, fontWeight: "600", color: "#fff" }}>{col.count} 📸</Text>
              </View>
            </View>
            <Text style={{ fontSize: 10, fontWeight: "500", color: P.text, marginTop: 4 }}>{col.name}</Text>
            <Text style={{ fontSize: 9, color: P.muted }}>{col.date}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* More options hint */}
      <TouchableOpacity
        onPress={onOpenMore}
        style={{ marginHorizontal: 16, marginBottom: 20, marginTop: 4, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 10, borderRadius: 12, borderWidth: 1.5, borderColor: P.border, backgroundColor: "#fff" }}
      >
        <Text style={{ fontSize: 11, color: P.muted }}>⋮  Settings, AI usage &amp; more</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
