import { Stack } from "expo-router";

const SLIDE_RIGHT = { presentation: "card", animation: "slide_from_right" } as const;
const SLIDE_UP = { presentation: "modal", animation: "slide_from_bottom" } as const;
const FADE = { presentation: "card", animation: "fade" } as const;

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* ── Tab navigators ── */}
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="(personal-tabs)" />

      {/* ── Business onboarding wizards ── */}
      <Stack.Screen name="biz/add-hotel" options={SLIDE_RIGHT} />
      <Stack.Screen name="biz/add-trek-guide" options={SLIDE_RIGHT} />
      <Stack.Screen name="biz/add-taxi-driver" options={SLIDE_RIGHT} />
      <Stack.Screen name="biz/add-travel-agent" options={SLIDE_RIGHT} />
      <Stack.Screen name="biz/add-adventure-activity" options={SLIDE_RIGHT} />
      <Stack.Screen name="biz/add-activity" options={SLIDE_RIGHT} />
      <Stack.Screen name="biz/add-package" options={SLIDE_RIGHT} />

      {/* ── Business dashboard secondary screens ── */}
      <Stack.Screen name="biz/add-listing" options={SLIDE_RIGHT} />
      <Stack.Screen name="biz/notifications" options={SLIDE_RIGHT} />
      <Stack.Screen name="biz/bookings" options={SLIDE_RIGHT} />
      <Stack.Screen name="biz/reviews" options={SLIDE_RIGHT} />
      <Stack.Screen name="biz/documents" options={SLIDE_RIGHT} />
      <Stack.Screen name="biz/availability" options={SLIDE_RIGHT} />
      <Stack.Screen name="biz/plan" options={SLIDE_RIGHT} />
      <Stack.Screen name="biz/photos" options={SLIDE_RIGHT} />
      <Stack.Screen name="biz/templates" options={SLIDE_RIGHT} />
      <Stack.Screen name="biz/chat-detail" options={SLIDE_RIGHT} />

      {/* ── Personal account stack screens ── */}
      <Stack.Screen name="personal/mango-chat" options={SLIDE_UP} />
      <Stack.Screen name="personal/notifications" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/mango-packing" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/wishlist" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/ai-planner" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/itinerary" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/map-view" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/place-detail" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/saved-itineraries" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/group-chat" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/group-expenses" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/group-members" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/group-invite" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/group-photos" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/create-group" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/group-discovery" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/p2p-chat" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/business-profile" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/booking-chat" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/booking-payment" options={SLIDE_UP} />
      <Stack.Screen name="personal/booking-status" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/search-discover" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/safety-actions" options={SLIDE_UP} />
      <Stack.Screen name="personal/post-trip-review" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/premium" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/travel-diary" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/write-diary" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/refer-friend" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/my-photos" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/collection-detail" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/account-switch" options={FADE} />

      {/* ── Personal account settings ── */}
      <Stack.Screen name="personal/notification-prefs" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/language-region" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/privacy-safety" options={SLIDE_RIGHT} />
      <Stack.Screen name="personal/account-security" options={SLIDE_RIGHT} />
    </Stack>
  );
}

